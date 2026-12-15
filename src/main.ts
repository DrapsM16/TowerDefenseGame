import { workshop } from "./workshop";
import "./tooltip";
import { pickups } from "./pickups";
import { spec, range } from "./towers";
import { maps, waveNames, footprint } from "./map";
import { heroes, heroLevel } from "./towers";
import { machineSound } from "./audio";
import { lobby, home } from "./menu";
import { linked } from "./combat";
import { capability } from "./paths";
import { portraits } from "./portraits";
import { rack } from "./rack";
import { roles } from "./towers";
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { reading, description, research } from "./research";
import { tutorials } from "./line";
import { badge } from "./badges";
import { music, sound, prefs } from "./audio";
import { save, load, encode, decode, slot, warning } from "./save";
import { paths, details } from "./paths";
import { activate, kinds } from "./combat";
import { foes } from "./foes";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { art, colors } from "./art";
import { Clock, powers } from "./sim";
import { models } from "./models";
import { names, modes, tower, type Tower } from "./towers";
import { dist, type Point } from "./map";
import "./style.css";
import "./menus.css";
import "./workshop.css";
import "./arcade.css";
import "./rack.css";
const el = (id: string) => document.getElementById(id) as HTMLElement;
const canvas = document.querySelector("canvas") as HTMLCanvasElement,
	engine = new Engine(canvas, true);
let g = await load(),
	scene = new Scene(engine),
	world = art(scene, false, g.map),
	renderFoes = foes(world),
	clock = new Clock(),
	draw = models(world, true),
	choice = -1,
	pick: Tower | undefined,
	mouse: Point | undefined,
	inspect = false,
	prior = true;
async function restart() {
	if (!g.sandbox) {
		g = g.nextMatch(g.map, g.target);
		await save(g);
	}
	sessionStorage.setItem("retry", "1");
	location.reload();
}
const btn = (id: string, title: string, txt: string) =>
	'<button id="' +
	id +
	'" data-tip="' +
	title +
	'" aria-label="' +
	title +
	'">' +
	txt +
	"</button>";
el("hud").innerHTML =
	'<header><div class="pill"><span style="color:#ff546e">♥</span> <b id="hp"></b></div><div class="pill">🧵 <b id="grams"></b> g</div><div class="grow"></div><div class="pill" id="wave"></div>' +
	btn("home", "Home", "⌂") +
	btn("book", "Blueprints • B", "Blueprints") +
	btn("eye", "Inspect • I", "◉") +
	btn("settings", "Settings", "⚙") +
	'</header><div id="boss" hidden></div><button id="chill" data-tip="Slow traffic by 55% for 15 seconds of running waves. Each rental costs 75 g more."></button><aside><div id="swap"><button id="towerTab">Towers</button><button id="powerTab">Abilities</button></div><button id="heroBtn"></button><div id="towerRack">' +
	rack() +
	`</div><div id="powerRack" hidden><strong id="balance"></strong>${powers.map((v, i) => `<div><button id="use${i}" data-tip="${v.description}"><img alt="" data-model="${i + 15},0,0,0">${v.name}<small id="qty${i}"></small></button><button id="get${i}">Buy · ${v.price} FC</button></div>`).join("")}<small>One placement per item. Lasts this match.</small></div>` +
	btn("auto", "Auto-start waves", "Auto") +
	'<div class="row">' +
	btn("pause", "Pause", "Ⅱ") +
	btn("play", "Start or resume", "▶") +
	btn("speed", "Fast forward", "1×") +
	'</div></aside><article id="panel" hidden></article><footer><span id="note"></span><div id="tray" hidden><button id="fold" aria-expanded="true" aria-controls="abilities" aria-label="Toggle tower abilities"></button><div id="abilities"></div></div></footer>';
portraits();
const chill = el("chill") as HTMLButtonElement;
const rental = document.createElement("dialog");
rental.id = "rental";
rental.setAttribute("aria-labelledby", "rentTitle");
document.body.append(rental);
chill.onclick = () => {
	if (g.status || g.chill || rental.open) return;
	close();
	const paused = g.paused;
	g.paused = true;
	rental.innerHTML = `<strong>❄ CHILL ZONE</strong><h2 id="rentTitle">Spend ${g.rent} g to activate Chill Zone?</h2><p>Benchys inside the highlighted ring move <b>55% slower</b> for <b>15 seconds</b> of wave time.</p><small>Available · ${g.cash} g &nbsp; / &nbsp; Next use · ${g.rent + 75} g</small><div class="row"><button id="cancelRent" autofocus>Cancel</button><button id="confirmRent" ${g.cash < g.rent ? "disabled" : ""}>${g.cash < g.rent ? `Need ${g.rent - g.cash} g more` : `Activate · ${g.rent} g`}</button></div>`;
	rental.onclose = () => {
		if (!g.status) g.paused = paused;
	};
	el("cancelRent").onclick = () => rental.close();
	el("confirmRent").onclick = () => {
		if (rental.open && g.coolBend()) {
			sound("scan");
			rental.close();
			void save(g);
		}
	};
	rental.showModal();
};
const panel = el("panel");
let heroPanel: Tower | undefined,
	heroPreview = 0,
	heroKey = "";
const prefsDialog = document.createElement("dialog");
prefsDialog.id = "prefsDialog";
document.body.append(prefsDialog);
prefsDialog.oncancel = (event) => {
	event.preventDefault();
	close();
};
let showroom: ReturnType<typeof workshop> | undefined;
function enter() {
	showroom?.dispose();
	showroom = undefined;
	document.body.classList.remove("atHome");
	lobby.hidden = true;
	el("hud").hidden = false;
	resize();
}
function menu() {
	close();
	if (g.sandbox) {
		location.reload();
		return;
	}
	el("hud").hidden = true;
	document.body.classList.add("atHome");
	engine.resize();
	showroom ??= workshop(engine);
	home(
		g,
		(map, goal, hero) => {
			g = g.nextMatch(map, goal);
			g.hero = hero;
			clock = new Clock();
			cosmetic.clear();
			heard = -1;
			jobs = 0;
			scene.dispose();
			scene = new Scene(engine);
			world = art(scene, false, map);
			renderFoes = foes(world);
			draw = models(world, true);
			pilesUI = pickups(world, canvas);

			el("abilities").dataset.keys = "";
			el("abilities").replaceChildren();
			rail(false);
			enter();
			void save(g);
		},
		() => el("settings").click(),
		() => book(),
		enter,
		() => void save(g),
	);
}
el("home").onclick = menu;
function book(p = 0) {
	research(g, pick, () => void save(g), p);
}
el("book").onclick = () => book();
let resume = false;
let targeting: Tower | undefined;
function close() {
	targeting = undefined;
	heroPanel = undefined;
	heroPreview = 0;
	heroKey = "";
	panel.classList.remove("heroPanel");
	if (prefsDialog.open) {
		prefsDialog.close();
		el("hud").append(panel);
	}
	if (resume && !g.status && !inspect) g.paused = false;
	resume = false;
	panel.classList.remove("left", "machine", "failed");
	panel.replaceChildren();

	choice = -1;
	pick = undefined;
	panel.hidden = true;
	mouse = undefined;
	document.querySelectorAll(".shop").forEach((b) => {
		b.classList.remove("on");
	});
}
function select(t: Tower) {
	close();
	pick = t;
	panel.classList.add("machine");
	panel.style.setProperty("--paint", `#${colors[t.k]}`);
	panel.classList.toggle("left", t.x > 60);
	if (prefs.autoPause && !g.paused) {
		resume = true;
		g.paused = true;
	}
	panel.hidden = false;
	panel.innerHTML =
		'<div class="row"><img id="portrait" alt=""><h2 class="grow">' +
		names[t.k] +
		' <strong id="build"></strong>' +
		"</h2>" +
		btn("x", "Close", "×") +
		'</div><div id="stats"><div>⚡ Damage<b id="damage"></b></div><div>♻ Recycled<b id="kills"></b></div><div>✦ Type XP<b id="typexp"></b></div></div><div id="traits"></div><select id="target">' +
		modes
			.map((s, i) => `<option ${t.mode === i ? "selected" : ""}>${s}</option>`)
			.join("") +
		'</select><div id="paths"></div>' +
		btn("expand", "All tiers", "Blueprints • B") +
		btn("sell", "Sell tower", `Sell • ${Math.floor(t.spent * 0.7)} g`);
	if (t.k === 10) {
		el("target").insertAdjacentHTML(
			"afterend",
			btn(
				"landing",
				"Choose an earlier belt tile in range. One pull per hull. Claw tiers 4 and 5 unlock XL and Industrial.",
				t.landing === undefined ? "⌖  Set drop point" : "⌖  Move drop point",
			) +
				(t.landing !== undefined
					? btn("resetDrop", "Default rewind", "Reset to automatic")
					: ""),
		);
		el("landing").onclick = () => {
			targeting = t;
			panel.hidden = true;
		};
		if (t.landing !== undefined)
			el("resetDrop").onclick = () => {
				delete t.landing;
				select(t);
			};
	}
	el("target").hidden = t.k === 3 || t.k === 7 || t.k === 9;
	el("expand").onclick = () => book();
	el("paths").innerHTML = [0, 1, 2]
		.map((i) => btn(`tier${i}`, `Upgrade path ${i + 1}`, ""))
		.join("");
	for (let i = 0; i < 3; i++)
		el(`tier${i}`).onclick = () => {
			if (g.lock(t, i).includes("research")) book(i);
			else g.upgrade(t, i);
		};
	el("target").onchange = (e) =>
		(t.mode = (e.target as HTMLSelectElement).selectedIndex);
	el("sell").onclick = () => {
		if (g.bins[t.id]?.count) {
			g.collect(t.id);
			sound("done");
			return;
		}
		if (t.left) g.cancel(t);
		else g.sell(t);
		close();
	};
	el("x").onclick = close;
}
function resize() {
	engine.resize();
	world.resize();
}
window.onresize = resize;
function toggle() {
	if (g.status) return;
	inspect = !inspect;
	if (inspect) {
		prior = g.paused;
		g.paused = true;
		close();
	} else g.paused = prior;
	document.body.classList.toggle("inspect", inspect);
	el("hud").hidden = inspect;
	world.inspection(inspect);
	resize();
}
el("eye").onclick = toggle;
el("settings").onclick = () => {
	if (g.status && lobby.hidden) return;
	close();
	g.paused = true;
	panel.hidden = false;
	prefsDialog.append(panel);
	prefsDialog.showModal();
	panel.innerHTML =
		"<h2>Workshop • Guest " +
		slot +
		"</h2><strong>Level " +
		(1 + Math.floor(g.playerXP / 250)) +
		" • " +
		(g.playerXP % 250) +
		"/250 XP</strong><small>Research is shared across runs.</small>" +
		"<details><summary>Tower XP</summary>" +
		names.map((n, i) => `${n} • ${Math.floor(g.xp[i])} XP`).join("<br>") +
		"</details>" +
		'<div class="row">' +
		[1, 2, 3]
			.map((i) => btn(`guest${i}`, "Switch profile", `Guest ${i}`))
			.join("") +
		'</div><small>Right drag to pan • Wheel to zoom • I to inspect and return</small><div id="prefs"></div>' +
		btn("lab", "Sandbox", "Sandbox") +
		btn("export", "Backup", "Export save") +
		'<label>Import<input type="file" id="import" accept=".json"></label>' +
		btn("reset", "Restart", "Restart run") +
		btn("x", "Close", "Close");
	// Profile settings
	const settings = el("prefs");
	settings.innerHTML = (Object.keys(prefs) as (keyof typeof prefs)[])
		.map(
			(k) =>
				"<label>" +
				{
					autoPause: "Pause on selection",
					destruction: "Shell sounds",
					shots: "Tower sounds",
					motion: "Reduced motion",
					low: "Low graphics",
					ui: "UI",
					ambient: "Ambience",
					music: "Music",
					effects: "Effects",
				}[k] +
				'<input id="opt' +
				k +
				'" ' +
				(typeof prefs[k] === "boolean"
					? `type="checkbox" ${prefs[k] ? "checked" : ""}`
					: `type="range" min="0" max="100" value="${prefs[k]}"`) +
				"></label>",
		)
		.join("");
	settings.oninput = (e) => {
		const f = e.target as HTMLInputElement;
		Object.assign(prefs, {
			[f.id.slice(3)]: f.type === "checkbox" ? f.checked : Number(f.value),
		});
		localStorage.setItem("mix", JSON.stringify(prefs));
		quality();
	};
	for (let i = 1; i <= 3; i++)
		el(`guest${i}`).onclick = async () => {
			await save(g);
			localStorage.setItem("guest", String(i));
			location.reload();
		};
	if (g.sandbox) label("lab", "Leave sandbox");
	el("lab").onclick = async () => {
		if (g.sandbox) {
			location.reload();
			return;
		}
		await save(g);
		enter();
		sandbox();
	};
	el("reset").onclick = () => {
		if (confirm("Restart this run? Earned XP stays.")) restart();
	};
	el("x").onclick = close;
	(el("export") as HTMLButtonElement).disabled = g.sandbox;
	el("export").onclick = () => {
		const a = document.createElement("a");
		a.href = URL.createObjectURL(new Blob([encode(g)]));
		a.download = `DrapsLabs-${slot}.json`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	};
	el("import").onchange = async (e) => {
		const f = (e.target as HTMLInputElement).files?.[0];
		if (!f) return;
		try {
			const run = decode(await f.text());
			if (confirm("Replace this guest save?")) {
				g = run;
				g.paused = true;
				await save(g);
				location.reload();
			}
		} catch {
			alert("Invalid or damaged save");
		}
	};
};
let last = "";
function checkpoint() {
	if (g.sandbox || inspect) return;
	const key = [
		g.cleared,
		Math.floor(g.tick / 150),
		g.status,
		g.cash,
		g.paused,
		g.running,
		g.auto,
		g.speed,
		g.id,
		g.target,
		g.plans,
		g.freeplay,
		g.towers.map((t) => t.mode),
	].join();
	if (
		(g.paused ||
			last.split(",")[0] !== String(g.cleared) ||
			last.split(",")[1] !== String(Math.floor(g.tick / 150))) &&
		last !== key
	) {
		last = key;
		void save(g);
	}
}
window.addEventListener("pagehide", () => void save(g));
if (
	location.protocol !== "file:" &&
	import.meta.env.PROD &&
	"serviceWorker" in navigator
)
	navigator.serviceWorker.register("./sw.js");
el("play").onclick = () => {
	if (el("prefs") && !panel.hidden) close();
	g.play();
};
el("pause").onclick = () => (g.paused = true);
el("speed").onclick = () => (g.speed = (g.speed % 3) + 1);
el("auto").onclick = () => (g.auto = !g.auto);
names.forEach((_, i) => {
	const b = el(`buy${i}`);
	b.onclick = () => {
		if (g.status) return;
		const last = choice;
		close();
		if (last !== i) {
			choice = i;
			b.classList.add("on");
		}
	};
});
el("heroBtn").onclick = () => {
	const last = choice;
	close();
	if (g.champion) {
		showHero(g.champion);
	} else if (last !== 12 + g.hero) choice = 12 + g.hero;
};

const kit = [
	"Starter frame",
	"Shoulder guards",
	"Ability core",
	"Stabilizer fins",
	"Twin emitters",
	"Visor plate",
	"Power pods",
	"Wing array",
	"Gold panels",
	"Crown assembly",
];
function showHero(t: Tower) {
	heroPanel = t;
	panel.hidden = false;
	panel.classList.add("heroPanel");
	panel.classList.toggle("left", t.x > 60);
	panel.style.setProperty("--paint", `#${colors[t.k]}`);
	const h = heroes[t.k - 12],
		level = heroLevel(t),
		next = heroPreview || Math.min(10, level + 1);
	const key = [
		t.id,
		t.xp,
		next,
		Math.ceil(t.cd / 30),
		t.left > 0,
		g.running,
		g.paused,
	].join();
	if (key === heroKey) return;
	heroKey = key;
	const model = (n: number) =>
		[t.k, Math.floor(n / 3), Math.floor(n / 4), Math.floor(n / 2), n].join();
	const stats = (n: number) =>
		spec({
			...t,
			xp: 4 * (n - 1),
			tiers: [Math.floor(n / 3), Math.floor(n / 4), Math.floor(n / 2)],
		});
	const a = stats(level),
		b = stats(next);
	const tile = (n: number, title: string) =>
		`<div><small>${title} · L${n}</small><img alt="${h.name} level ${n}" data-model="${model(n)}"><b>${kit[n - 1]}</b></div>`;
	panel.innerHTML = `<div class="row"><h2 class="grow">${h.name} <strong>LV ${level}</strong></h2>${btn("x", "Close", "×")}</div><small>${h.role}</small>
 <div class="heroPair">${tile(level, "EQUIPPED")}${tile(next, next === level + 1 ? "NEXT" : next === level ? "CURRENT" : "PREVIEW")}</div>
 <div class="heroSpecs">${[
		["Damage", a.damage.toFixed(1), b.damage.toFixed(1)],
		["Targets", a.pierce, b.pierce],
		["Range", a.range, b.range],
		["Shots/s", (30 / a.period).toFixed(2), (30 / b.period).toFixed(2)],
 ]
		.map(
			([label, x, y]) =>
				`<div>${label}<br><b>${x}${x === y ? "" : ` → ${y}`}</b></div>`,
		)
		.join("")}</div>
 <div class="levelStrip">${kit.map((name, i) => `<button data-tip="Level ${i + 1} · ${name}" aria-pressed="${next === i + 1}" class="${i < level ? "earned" : ""}"><img alt="" data-model="${model(i + 1)}">${i + 1}</button>`).join("")}</div>
 <small>${level === 10 ? "Maximum level" : `${4 - (t.xp % 4)} waves until level ${level + 1}`} · Select a level to preview</small>
 <div class="heroAbility"><strong>${h.skill} · LV 3</strong><br>${h.effect} · 30s cooldown</div>${btn("cast", h.skill, level < 3 ? "Unlocks at level 3" : t.cd ? `Charging · ${Math.ceil(t.cd / 30)}s` : h.skill)}`;
	panel
		.querySelectorAll<HTMLButtonElement>(".levelStrip button")
		.forEach((node, i) => {
			node.onclick = () => {
				heroPreview = i + 1;
				showHero(t);
			};
		});
	(el("cast") as HTMLButtonElement).disabled =
		level < 3 || !!t.cd || !!t.left || !g.running || g.paused;
	el("cast").onclick = () => {
		if (g.special()) close();
	};
	el("x").onclick = close;
}
function rail(power: boolean) {
	close();
	el("towerRack").hidden = power;
	el("powerRack").hidden = !power;
	el("towerTab").setAttribute("aria-pressed", String(!power));
	el("powerTab").setAttribute("aria-pressed", String(power));
}
el("towerTab").onclick = () => rail(false);
el("powerTab").onclick = () => rail(true);
powers.forEach((_, i) => {
	el(`use${i}`).onclick = () => {
		const previous = choice;
		close();
		if (previous !== 15 + i) choice = 15 + i;
	};
	el(`get${i}`).onclick = () => {
		if (g.purchase(i)) {
			void save(g);
			sound("done");
		}
	};
});
rail(false);
function pointer(e: MouseEvent) {
	const a = world.point(e);
	if (e.shiftKey) {
		a.x = Math.round(a.x / 5) * 5;
		a.y = Math.round(a.y / 5) * 5;
	}
	return a;
}
function nearest(t: Tower, p: Point) {
	let best = 2.6,
		index = -1;
	maps[g.map].route.forEach((q, i) => {
		const d = dist(q, p);
		if (d < best && dist(q, t) <= range(t)) {
			best = d;
			index = i;
		}
	});
	return index;
}
const marker = document.createElement("div");
marker.id = "dropMarker";
marker.textContent = "⌖";
el("hud").prepend(marker);
canvas.onpointermove = (e) => (mouse = pointer(e));
canvas.onpointerleave = () => (mouse = undefined);
canvas.onclick = (e) => {
	if (inspect || g.status) return;
	const p = pointer(e);
	if (targeting) {
		const t = targeting,
			i = nearest(t, p);
		if (i >= 0) {
			t.landing = i;
			sound("done");
			select(t);
			void save(g);
		}
		return;
	}
	if (choice >= 12 && choice < 15) {
		if (g.recruit(p)) {
			close();
			sound("place");
		}
		return;
	}
	if (choice >= 15) {
		if (g.deploy(p, choice - 15)) {
			close();
			sound("place");
			void save(g);
		}
		return;
	}
	if (choice >= 0) {
		const placed = g.place(p, choice);
		if (placed) {
			if (!g.running) cosmetic.set(placed.id, performance.now());
			sound("place");
			close();
		}
		return;
	}
	const t = g.towers.find((t) => dist(t, p) < footprint(t.k) + 0.25);
	if (t && t.k >= 12) {
		close();
		showHero(t);
	} else if (t) select(t);
	else {
		close();
		const f = g.fixtures.find((q) => dist(q, p) < 2.7);
		if (f) {
			const item = powers[f.kind];
			panel.hidden = false;
			panel.innerHTML = `<h2>${item.name}</h2><p>${item.description}</p>${btn("x", "Close", "Close")}`;
			el("x").onclick = close;
		}
	}
};
window.onkeydown = (e) => {
	if (rental.open || reading() || prefsDialog.open) return;
	if (!lobby.hidden) {
		if (e.key === "Escape") document.getElementById("back")?.click();
		return;
	}
	if (!inspect && !g.status && !e.repeat) {
		if (e.key.toLowerCase() === "b") book();
		if (pick && ["1", "2", "3"].includes(e.key))
			el(`tier${Number(e.key) - 1}`).click();
	}
	if (g.status) return;
	if (e.key === "Escape") inspect ? toggle() : close();
	if (e.key === "i") toggle();
	if (!inspect && e.key === " " && e.target === document.body) {
		e.preventDefault();
		if (g.paused) g.play();
		else g.paused = true;
	}
};
function label(id: string, v: string | number) {
	if (el(id).textContent !== String(v)) el(id).textContent = String(v);
}
function upgrades(t: Tower) {
	label(
		"traits",
		capability(t, !!linked(g, t)) +
			(t.k === 3
				? ` • ${t.chain} waves farmed • Growth after 3/8/15/25 waves with 0/2/4/5 upgrades`
				: t.k === 7
					? ` • Up to ${4 + t.tiers[1] + Math.min(4, Math.floor(t.chain / 6))} cycles this wave`
					: ""),
	);

	label("build", t.tiers.join("-"));
	const model = [t.k, ...t.tiers].join();
	if (el("portrait").dataset.model !== model)
		el("portrait").dataset.model = model;
	label("damage", Math.round(t.damage).toLocaleString());
	label("kills", t.kills.toLocaleString());
	label("typexp", Math.floor(g.xp[t.k]).toLocaleString());
	for (let i = 0; i < 3; i++) {
		const b = el(`tier${i}`) as HTMLButtonElement,
			n = t.tiers[i],
			path = paths[t.k][i];
		const msg = g.lock(t, i),
			s =
				badge(t.k, i, Math.min(5, n + 1)) +
				"<div><strong>" +
				(n === 5 ? "MAX " : `T${n + 1}`) +
				"</strong> " +
				path[Math.min(n, 4)] +
				"<small>" +
				details(t, i) +
				"</small><small class='tag'>" +
				(n === 5 ? "MAX" : msg || `${g.price(t, i)} g`) +
				"</small></div>";
		if (b.dataset.last !== s) {
			b.innerHTML = s;
			b.dataset.last = s;
		}
		b.dataset.head = path[Math.min(n, 4)];
		b.dataset.tip = description(t, i, Math.min(5, n + 1));
		b.disabled = !!msg && !msg.includes("research");
	}
}
const fold = el("fold"),
	bar = el("abilities");
let folded = localStorage.getItem("trayFolded") === "1";
fold.onclick = () => {
	folded = !folded;
	localStorage.setItem("trayFolded", folded ? "1" : "0");
};
function abilities() {
	const unlocked = g.towers.filter(
		(t) =>
			(t.k === 2 && t.tiers[0] === 5) ||
			(t.k === 3 && t.tiers[1] === 5) ||
			(t.k >= 12 && heroLevel(t) >= 3),
	);
	el("tray").hidden = !unlocked.length || !!g.status || inspect;
	if (!unlocked.length || g.status || inspect) return;
	bar.hidden = folded;
	fold.setAttribute("aria-expanded", String(!folded));
	label(
		"fold",
		folded
			? `⚡ ${unlocked.filter((t) => !t.cd).length}/${unlocked.length}  ›`
			: "‹  ⚡",
	);
	const key = unlocked
		.map((t) => [t.k, t.id, ...t.tiers, t.k >= 12 ? heroLevel(t) : 0].join())
		.join("/");
	if (bar.dataset.keys !== key) {
		bar.dataset.keys = key;
		bar.innerHTML = unlocked
			.map((t) => {
				const [name, effect] =
					t.k >= 12
						? [heroes[g.hero].skill, heroes[g.hero].effect]
						: t.k === 2
							? ["Absolute Zero", "Freeze the line for 3.7s or 0.7s for bosses"]
							: [
									"Material Lab",
									"Double nearby damage for 8s • 2,000 g on first two uses per wave",
								];
				return `<button style="--tone:#${colors[t.k]}" data-tip="${name} • ${effect}" id="act${t.id}"><img data-model="${[t.k, ...t.tiers, t.k >= 12 ? heroLevel(t) : 1].join()}" alt=""><span>${name}<small id="cd${t.id}"></small></span></button>`;
			})
			.join("");
		for (const t of unlocked)
			el(`act${t.id}`).onclick = () => {
				if (t.k >= 12) g.special();
				else activate(g, t);
			};
	}
	for (const t of unlocked) {
		const b = el(`act${t.id}`) as HTMLButtonElement;
		b.disabled = !!t.cd || !g.running || g.paused;
		label(
			`cd${t.id}`,
			t.cd
				? `${Math.ceil(t.cd / 30)}s`
				: g.running
					? g.paused
						? "Paused"
						: "Ready"
					: "Next wave",
		);
	}
}
function sandbox() {
	close();
	g.sandbox = true;
	g.cash = 999999;
	g.lives = 999999;
	g.auto = false;
	panel.hidden = false;
	panel.innerHTML =
		'Sandbox • progress disabled<input type="number" min="1" max="100" id="num" value="1">' +
		btn("jump", "Start wave", "Jump to wave") +
		'<select id="foe">' +
		kinds.map((k) => `<option>${k}</option>`).join("") +
		"</select>" +
		btn("spawn", "Spawn", "Spawn enemy") +
		btn("x", "Close", "Close");
	el("jump").onclick = () => {
		g.status = "";
		g.fx = [];
		g.trails = [];
		g.enemies = [];
		g.running = false;
		g.wave =
			Math.min(
				100,
				Math.max(
					1,
					Math.floor(Number((el("num") as HTMLInputElement).value) || 1),
				),
			) - 1;
		g.play();
		close();
	};
	el("spawn").onclick = () => {
		if (!g.running) {
			g.wave = Math.max(1, g.wave);
			g.running = true;
		}
		g.spawn((el("foe") as HTMLSelectElement).selectedIndex);
		g.paused = false;
	};
	el("x").onclick = close;
}
let pilesUI = pickups(world, canvas);
function hud() {
	pilesUI(g);
	if (heroPanel) showHero(heroPanel);
	const h = heroes[g.hero],
		hero = g.champion;
	const hb = el("heroBtn");
	const stamp = [
		g.hero,
		hero?.id,
		hero?.xp,
		Math.ceil((hero?.cd ?? 0) / 30),
		!!hero?.left,
	].join();
	if (hb.dataset.stamp !== stamp) {
		hb.dataset.stamp = stamp;
		hb.dataset.tip = `${h.name} • ${h.role} • ${h.skill} at level 3 · ${h.effect}`;
		hb.innerHTML = `<img alt="" data-model="${12 + g.hero},${hero?.tiers.join() ?? "0,0,0"},${hero ? heroLevel(hero) : 1}"><span>${h.name} ${hero ? `L${heroLevel(hero)}` : ""}<small>${!hero ? "300 g" : hero.left ? "Printing" : hero.cd ? `${Math.ceil(hero.cd / 30)}s` : heroLevel(hero) >= 3 ? h.skill : "Hero"}</small></span>`;
	}
	label("balance", g.sandbox ? "Sandbox" : `◆ ${g.credits} FC`);
	powers.forEach((item, i) => {
		label(`qty${i}`, g.sandbox ? "Unlimited" : `× ${g.inventory[i]} owned`);
		const use = el(`use${i}`) as HTMLButtonElement;
		use.classList.toggle("on", choice === 15 + i);
		use.disabled = !g.sandbox && !g.inventory[i];
		(el(`get${i}`) as HTMLButtonElement).disabled =
			g.sandbox || g.credits < item.price;
	});
	if (g.status && !el("again") && !prefsDialog.open) {
		close();
		panel.hidden = false;
		panel.innerHTML =
			"<h2>" +
			g.status +
			"</h2>Wave " +
			g.wave +
			" • " +
			g.towers.reduce((n, t) => n + t.kills, 0) +
			" recycled" +
			(g.status === "Shipment secured"
				? `<strong>${g.sandbox ? "Sandbox" : `★ ${maps[g.map].name} · ${waveNames[g.target / 20 - 2]} medal<br>+${g.prize} Factory Credits`}</strong>` +
					btn("endHome", "Home", "Home") +
					btn("continue", "Continue freeplay", "Continue freeplay")
				: "") +
			btn("again", "Play again", "Play again");
		if (g.status === "Line breached") {
			panel.classList.add("failed");
			panel.innerHTML = `<div class="verdict"><span>PRODUCTION LINE BREACHED</span><h1>FAILED</h1><p>Wave ${g.wave} <strong> / </strong> ${g.towers.reduce((n, t) => n + t.kills, 0).toLocaleString()} recycled</p>${btn("again", "Play again", "↻  Play again")}</div>`;
		}
		panel
			.querySelector(".verdict")
			?.insertAdjacentHTML("beforeend", btn("endHome", "Home", "Home"));
		if (el("endHome")) el("endHome").onclick = menu;
		el("again").onclick = restart;
		if (el("continue"))
			el("continue").onclick = () => {
				g.continue();
				close();
			};
	}
	label("hp", g.sandbox ? "LAB" : g.lives);
	label("grams", g.cash);
	label("wave", `▰ ${g.wave} / ${g.freeplay ? "∞" : g.target}`);

	const boss = g.enemies.find((e) => e.k >= 10),
		banner = el("boss");
	banner.hidden = !boss;
	if (boss) {
		const hp = Math.ceil((boss.hp / boss.max) * 100),
			info =
				kinds[boss.k] +
				" · " +
				hp +
				"% · " +
				Math.ceil(boss.armor) +
				" armour · " +
				(boss.warning ? "⚠ " : "") +
				["Swarm", "Replate", "Cloak", "High-infill swarm"][boss.k - 10];
		if (banner.dataset.last !== info) {
			banner.dataset.last = info;
			banner.innerHTML = `${info}<div style="--hp:${hp}%"></div>`;
		}
	}
	const spotIndex =
		targeting && mouse ? nearest(targeting, mouse) : pick?.landing;
	marker.hidden = spotIndex === undefined || spotIndex < 0 || !pick;
	if (spotIndex !== undefined && !marker.hidden) {
		const q = maps[g.map].route[spotIndex];
		if (q) {
			const pos = Vector3.Project(
				new Vector3(q.x, 0.5, -q.y),
				Matrix.Identity(),
				world.cam.getTransformationMatrix(),
				world.cam.viewport.toGlobal(canvas.clientWidth, canvas.clientHeight),
			);
			marker.style.left = `${pos.x}px`;
			marker.style.top = `${pos.y}px`;
		}
	}
	label("speed", `${g.speed}×`);
	el("auto").classList.toggle("on", g.auto);
	label(
		"note",
		targeting
			? "Click an earlier belt tile inside the ring • Esc cancels"
			: g.status
				? ""
				: warning
					? warning
					: choice >= 0
						? (mouse && g.reason(mouse, choice)) ||
							`${
								choice >= 12 && choice < 15
									? heroes[g.hero].role
									: choice >= 15
										? powers[choice - 15].description
										: roles[choice]
							} • Esc cancels`
						: g.paused
							? g.running
								? "Paused"
								: `Next   ${g.preview()}   ${tutorials[g.wave + 1] ?? ""}`
							: g.enemies.some((e) => e.warning)
								? "⚠ Boss releasing reinforcements"
								: "",
	);
	if (pick)
		label(
			"sell",
			g.bins[pick.id]?.count
				? `Collect ${g.bins[pick.id].count * 20} g before selling`
				: pick.left
					? `Cancel print +${pick.price} g`
					: `Sell • ${Math.floor(pick.spent * 0.7)} g`,
		);
	if (pick) upgrades(pick);

	abilities();
}
function quality() {
	engine.setHardwareScalingLevel(prefs.low ? 1.6 : 1);
	resize();
}
quality();
let jobs = 0,
	heard = -1;
function audio() {
	music(g);
	const now = g.towers.filter((t) => t.left).length;
	if (jobs > now) sound("done");
	jobs = now;
	if (heard !== g.tick) {
		const played = new Set<string>();
		for (const e of g.events)
			if (g.tick - 11 + e.life > heard && !played.has(e.kind)) {
				sound(e.kind, e.k);
				played.add(e.kind);
			}
		heard = g.tick;
	}
}
const cosmetic = new Map<number, number>();
Object.assign(window, { state: () => g });
if (!sessionStorage.getItem("retry")) menu();
else enter();
sessionStorage.removeItem("retry");
engine.runRenderLoop(() => {
	if (!lobby.hidden) {
		if (!prefsDialog.open && !reading()) showroom?.frame();
		return;
	}

	g.onMachine = machineSound;
	clock.advance(g, Math.min(engine.getDeltaTime(), 250));
	audio();
	world.move(
		prefs.motion ? 0 : g.tick / 30,
		g.chill > 0 || rental.open || chill.matches(":hover"),
	);
	const spot = Vector3.Project(
		new Vector3(13, 0, -35),
		Matrix.Identity(),
		world.cam.getTransformationMatrix(),
		world.cam.viewport.toGlobal(canvas.clientWidth, canvas.clientHeight),
	);
	chill.style.left = `${spot.x}px`;
	chill.style.top = `${spot.y}px`;
	chill.hidden =
		!!g.status ||
		spot.x < 45 ||
		spot.x > canvas.clientWidth - 45 ||
		spot.y < 85 ||
		spot.y > canvas.clientHeight - 50;
	chill.disabled = !!g.chill;
	chill.classList.toggle("active", !!g.chill);
	label(
		"chill",
		g.chill ? `❄ CHILL · ${Math.ceil(g.chill / 30)}s` : `❄ CHILL · ${g.rent} g`,
	);
	draw(
		g.towers
			.map((t) => {
				const start = cosmetic.get(t.id);
				if (start === undefined) return t;
				const f = (performance.now() - start) / 1500;
				if (g.running || prefs.motion || f >= 1) {
					cosmetic.delete(t.id);
					return t;
				}
				return { ...t, left: 1 - f, duration: 1 };
			})
			.concat(
				g.fixtures.map((f) => tower({ x: f.x, y: f.y }, 15 + f.kind, f.id)),
			),
		choice >= 0 && mouse ? tower(mouse, choice, -1) : pick,
		!mouse || !g.reason(mouse, choice),
		choice >= 0,
	);
	renderFoes(g);
	hud();
	checkpoint();
	scene.render();
});
