"""Short-lived private co-op rooms. The host runs the existing game simulation."""
import hashlib
import json
import re
import secrets
import threading
import time

ROOMS = {}
LOCK = threading.Condition()
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
ACTIONS = {"place", "upgrade", "sell", "target", "collect", "send", "hero", "control", "ability", "clock", "scrap"}


def check_rematch(room):
    if room["started"] and room["players"] and all(room["votes"].get(p)=="again" for p in room["players"]):
        room.update(started=False, snapshot=None, commands=[], serial=0, streams={}, receipts={},
                    votes={}, promote=False, match=room["match"]+1)
        LOCK.notify_all()


def depart(room, pid):
    for field in ("players", "heroes", "rates", "streams", "seen", "votes"):
        room[field].pop(pid, None)
    room["commands"] = [c for c in room["commands"] if c["player"] != pid]
    if not room["players"] or (pid == room["host"] and not room["started"]):
        del ROOMS[room["code"]]
    elif pid == room["host"]:
        room["host"] = next(iter(room["players"]))
        room["promote"] = True
        room["streams"].pop(room["host"], None)
    check_rematch(room)
    LOCK.notify_all()


def room_request(player, route, body, loadout=None):
    with LOCK:
        now = time.monotonic()
        for code, room in list(ROOMS.items()):
            if now - room["touched"] > 900:
                del ROOMS[code]
        status, result = handle(player, route, body, now, loadout)
        if status == 200 and route == "sync" and result["started"] and result["host"] != player["id"] and "since" in body:
            code = result["code"]
            room = ROOMS[code]
            def changed():
                return (ROOMS.get(code) is not room or room["host"] == player["id"]
                        or (room["snapshot"] or {}).get("serial",0) != body["since"])
            if not LOCK.wait_for(changed, timeout=.32):
                return 200, dict(view(room), snapshot=None, waitMs=(time.monotonic()-now)*1000)
            if ROOMS.get(code) is not room:
                return 404, {"error":"Room closed or expired."}
            result = dict(view(room),waitMs=(time.monotonic()-now)*1000)
        return status, result


def handle(player, route, body, now, loadout=None):
    pid = player["id"]
    if route in ("create","settings"):
        map_id, target, hero = body.get("map"), body.get("target"), body.get("hero",0)
        if type(hero) is not int or not 0 <= hero < 5 or type(map_id) is not int or not 0 <= map_id < 11 or target not in (40, 60, 80, 100):
            return 400, {"error": "Choose a valid map and difficulty."}
    if route == "create":
        previous = next((r for r in ROOMS.values() if r["host"] == pid), None)
        if previous:
            # A phone can reload the page and lose its in-memory room controls.
            # Require both explicit replacement and a quiet room, checked under LOCK.
            if now-max(previous["seen"].values()) <= 45:
                return 409, {"error":"Your room is still active. Leave it there or try again after 45 seconds of inactivity."}
            if body.get("replaceInactive") != previous["code"]:
                return 409, {"error":"Your previous room is inactive.", "inactiveRoom":previous["code"]}
            del ROOMS[previous["code"]]
            LOCK.notify_all()
        elif len(ROOMS) >= 24:
            return 409, {"error": "All rooms are in use. Try again later."}
        code = "".join(secrets.choice(ALPHABET) for _ in range(8))
        while code in ROOMS:
            code = "".join(secrets.choice(ALPHABET) for _ in range(8))
        ROOMS[code] = dict(code=code, host=pid, players={pid: player["display"]},
                           map=map_id, target=target, heroes={pid:hero}, started=False, snapshot=None,
                           commands=[], serial=0, touched=now, rates={}, streams={},
                           seen={pid:now}, votes={}, promote=False, match=0)
        return 200, view(ROOMS[code])
    code = body.get("code")
    if not isinstance(code, str) or not re.fullmatch(r"[A-Z2-9]{8}", code):
        return 400, {"error": "Enter the eight-character room code."}
    room = ROOMS.get(code)
    if not room:
        return 404, {"error": "Room closed or expired."}
    host = room["host"] == pid
    if route == "join" and pid not in room["players"]:
        if room["started"] or len(room["players"]) >= 4:
            return 409, {"error": "This room is full or the match has started."}
        hero=body.get("hero",0)
        if type(hero) is not int or not 0 <= hero < 5:
            return 400, {"error":"Invalid hero."}
        room.get("invites",{}).pop(pid,None)
        room["heroes"][pid]=hero
        room["players"][pid] = player["display"]
    if pid not in room["players"]:
        return 403, {"error": "Join this room first."}
    room["seen"][pid]=now
    if room["started"]:
        for other, seen in list(room["seen"].items()):
            if now-seen > 45:
                depart(room,other)
        host = room["host"] == pid
    last, count = room["rates"].get(pid, (now, 0))
    if now - last >= 1:
        last, count = now, 0
    if count >= 24:
        return 429, {"error": "Room requests arrived too quickly."}
    room["rates"][pid] = last, count + 1
    if route not in ("join","leave","create") and body.get("match",0) != room["match"]:
        if route in ("sync","ping"):
            return 200, view(room)
        return 409, {"error":"The last match has ended. Refreshing the room."}
    if route == "stream":
        if not room["started"]:
            return 409, {"error":"Start the match first."}
        token=object()
        room["streams"][pid]=token
        LOCK.notify_all()
        return 200, updates(room,pid,token)
    if route == "ping":
        return 200, dict(view(room),snapshot=None)
    if route == "leave":
        depart(room,pid)
        return 200, {"ok": True}
    if route == "vote":
        again = body.get("choice") == "again"
        end = (room["snapshot"] or {}).get("game",{}).get("status")
        if not room["started"] or not (end == "Shipment secured" or again and end == "Line breached"):
            return 409, {"error":"Waiting for the victory screen. Try again in a moment."}
        if not all(room["votes"].get(p) is True for p in room["players"]):
            room["votes"][pid]="again" if again else True
        check_rematch(room)
        return 200, dict(view(room),snapshot=None)
    if route == "settings":
        if not host or room["started"]:
            return 403, {"error":"Only the host can edit a waiting room."}
        room.update(map=map_id,target=target)
    if route == "hero":
        hero=body.get("hero")
        if room["started"] or type(hero) is not int or not 0 <= hero < 5:
            return 400, {"error":"Choose a hero before the match starts."}
        room.get("invites",{}).pop(pid,None)
        room["heroes"][pid]=hero
    if route == "start":
        if not host or len(room["players"]) < 2 or room["started"]:
            return 409, {"error": "The host can start when two or more players have joined."}
        room.pop("invites",None)
        room["started"] = True
        room["seen"]=dict.fromkeys(room["players"],now)
    if host:
        room["touched"] = now
    if route == "command":
        command = body.get("command")
        if not room["started"] or not isinstance(command, dict):
            return 400, {"error": "The match is not ready."}
        # Keep recent receipts across reconnects and host acknowledgements.
        # Old clients do not issue request IDs.
        rid = body.get("requestId")
        if rid is not None:
            if not isinstance(rid, str) or not re.fullmatch(r"[A-Za-z0-9_-]{12,64}", rid):
                return 400, {"error": "Invalid command ID."}
            receipts = room.setdefault("receipts", {}).setdefault(pid, {})
            fingerprint = hashlib.sha256(json.dumps(command, sort_keys=True).encode()).digest()
            if rid in receipts:
                seq, original = receipts[rid]
                if original != fingerprint:
                    return 409, {"error": "Command ID already used."}
                return 200, {"queued": seq}
        action = command.get("action")
        if not isinstance(action, str) or action not in ACTIONS or len(room["commands"]) >= 96:
            return 400, {"error": "Invalid action or the host is catching up."}
        clean = {}
        for key in ("x", "y", "tower", "kind", "path", "mode", "amount", "curl", "use", "flag"):
            value = command.get(key)
            if type(value) in (int, float) and -1000000 <= value <= 1000000:
                clean[key] = value
        # Never accept a research level or inventory count supplied by a guest.
        if action=="upgrade" and clean.get("kind")==0 and clean.get("path")==3:
            clean["unlocked"]=6 if isinstance(loadout,dict) and loadout.get("apexUnlocked") is True else 0
        elif action=="upgrade" and clean.get("kind")==1 and clean.get("path")==3:
            # Authenticate research from the saved guest profile, never the command.
            # A high-investment fleet can exceed the ordinary 1,000,000 g transfer cap.
            count, spent = clean.get("mode"), command.get("amount")
            if type(count) is not int or not 3 <= count <= 500 or type(spent) is not int or not 0 <= spent <= 2**53 - 1:
                return 400, {"error":"Invalid Helios Array fusion quote."}
            clean["amount"]=spent
            plans=loadout.get("plans") if isinstance(loadout,dict) else None
            researched=(isinstance(plans,list) and len(plans)>1 and plans[1]==[5,5,5] and loadout.get("heliosUnlocked") is True)
            clean["unlocked"]=6 if researched else 0
        elif action=="upgrade" and clean.get("kind")==20 and clean.get("path")==3:
            # Authenticate research from the saved guest profile, never the command.
            # A high-investment fleet can exceed the ordinary 1,000,000 g transfer cap.
            count, spent = clean.get("mode"), command.get("amount")
            if type(count) is not int or not 3 <= count <= 500 or type(spent) is not int or not 0 <= spent <= 2**53 - 1:
                return 400, {"error":"Invalid Orbital Mill fusion quote."}
            clean["amount"]=spent
            plans=loadout.get("plans") if isinstance(loadout,dict) else None
            researched=(isinstance(plans,list) and len(plans)>20 and plans[20]==[5,5,5] and loadout.get("millUnlocked") is True)
            clean["unlocked"]=6 if researched else 0
        elif action == "upgrade":
            k, path = clean.get("kind"), clean.get("path")
            if type(k)!=int or type(path)!=int or not (k in (0,1,3,5,10,17,18,19,20,21,22,23,25,26,27,30,31) and 0<=path<3):
                return 400, {"error":"Invalid blueprint."}
            try:
                tier=loadout["plans"][k][path]
            except (IndexError, TypeError, KeyError):
                tier=0
            clean["unlocked"]=tier if type(tier)==int and 0<=tier<=5 else 0
        if action=="place" and clean.get("kind") in (15,28):
            try:
                stock=loadout["inventory"][2 if clean["kind"]==28 else 0]
            except (IndexError, TypeError, KeyError):
                stock=0
            if type(stock)!=int or stock<=0 or type(clean.get("use"))!=int:
                return 409, {"error":"No stock for that ability."}
            clean["stock"]=stock
        recipient = command.get("recipient")
        if isinstance(recipient, str) and recipient in room["players"]:
            clean["recipient"] = recipient
        room["serial"] += 1
        room["commands"].append(dict(clean, action=action, player=pid, seq=room["serial"]))
        if rid is not None:
            receipts[rid] = (room["serial"], fingerprint)
            if len(receipts) > 256:
                del receipts[next(iter(receipts))]
        LOCK.notify_all()
        return 200, {"queued": room["serial"]}
    if route == "sync" and host and room["started"]:
        snapshot = body.get("snapshot")
        if snapshot is not None:
            if not isinstance(snapshot, dict) or not isinstance(snapshot.get("game"), dict):
                return 400, {"error": "Invalid match state."}
            if type(snapshot.get("serial")) is not int:
                return 400, {"error":"Missing state sequence."}
            if snapshot["serial"] > (room["snapshot"] or {}).get("serial",0):
                if not snapshot["game"].get("status"):
                    room["votes"].clear()
                room["snapshot"] = snapshot
                room["promote"] = False
                LOCK.notify_all()
        ack = body.get("ack")
        if type(ack) is int and not room["promote"]:
            room["commands"] = [cmd for cmd in room["commands"] if cmd["seq"] > ack]
    result = view(room)
    if host:
        if not room["promote"]:
            result["snapshot"] = None
        result["commands"] = room["commands"][:32]
    return 200, result


def updates(room,pid,token):
    """Push just the latest frame or unacknowledged commands, never a backlog."""
    host=room["host"]==pid
    last=0
    deadline=time.monotonic()+55
    def active():
        return ROOMS.get(room["code"]) is room and room["streams"].get(pid) is token
    def serial():
        return room["serial"] if host else (room["snapshot"] or {}).get("serial",0)
    try:
        yield {"ready":True}
        while time.monotonic()<deadline:
            with LOCK:
                LOCK.wait_for(lambda:not active() or serial()>last,timeout=1.5)
                if not active():
                    return
                data={}
                if serial()>last:
                    if host:
                        data["commands"]=[c for c in room["commands"] if c["seq"]>last]
                    else:
                        data["snapshot"]=room["snapshot"]
                    last=serial()
            yield data
    finally:
        with LOCK:
            if active():
                room["streams"].pop(pid,None)


def view(room):
    result={key: room[key] for key in ("code", "host", "map", "target", "started", "snapshot", "match")}
    return dict(result,heroes=room["heroes"].copy(),players=room["players"].copy(),votes=room["votes"].copy())

