import test from "node:test";
import assert from "node:assert/strict";
import { Game, Clock } from "../src/sim";
test("fixed clock and RNG", () => {
	let h = new Set();
	for (let fps of [30, 60, 120]) {
		let g = new Game(),
			c = new Clock();
		g.paused = false;
		g.random();
		for (let i = 0; i < fps * 2; i++) c.advance(g, 1000 / fps);
		g.paused = true;
		c.advance(g, 100);
		assert.equal(g.tick, 60);
		h.add(g.hash());
	}
	assert.equal(h.size, 1);
});
import { fits } from "../src/map";
test("room for 50", () => {
	let a = [];
	for (let x = 5; x < 116; x += 6)
		for (let y = 12; y < 68; y += 6) if (fits({ x, y }, a)) a.push({ x, y });
	assert.ok(a.length >= 50);
});
test("placement transactions", () => {
	const g = new Game();
	let t = g.place({ x: 45, y: 23 }, 0)!;
	assert.equal(g.cash, 600);
	for (let p of [t, { x: 45, y: 17 }, { x: 0, y: 0 }, { x: 10, y: 64 }])
		assert.equal(g.place(p, 0), undefined);
	g.sell(t);
	g.sell(t);
	assert.equal(g.cash, 705);
	g.cash = 0;
	assert.ok(!g.place(t, 0));
});
test("parallel prints, pause, upgrade cancellation and exact refund", () => {
	let g = new Game();
	g.play();
	let t = g.place({ x: 45, y: 23 }, 0)!,
		b = g.place({ x: 52, y: 23 }, 0)!;
	g.sell(t);
	assert.equal(g.cash, 450);
	g.paused = true;
	new Clock().advance(g, 250);
	assert.equal(t.left, 45);
	g.cancel(b);
	g.cancel(b);
	assert.equal(g.cash, 600);
	g.paused = false;
	for (let i = 0; i < 45; i++) g.step();
	assert.equal(t.left, 0);
	g.queue(t, 0, 100);
	g.cancel(t);
	assert.equal(g.cash, 600);
	assert.equal(t.tiers[0], 0);
});
import { length } from "../src/map";
import { combat } from "../src/combat";

import { hit, hidden } from "../src/combat";
import { pack, groups } from "../src/line";
import { tower } from "../src/towers";
test("split carries excess damage only into first child", () => {
	const g = new Game(),
		t = tower({ x: 0, y: 0 }, 0, 1);
	hit(g, t, g.spawn(5), 3);
	assert.deepEqual(
		g.enemies.map((e) => e.k),
		[2, 4],
	);
});
test("no repeated rewards or duplicate children for regrown shells", () => {
	const g = new Game(),
		t = tower({ x: 0, y: 0 }, 0, 1),
		e = g.spawn(pack(5, "R"));
	hit(g, t, e, 1);
	const cash = g.cash,
		work = g.work[0];
	for (let i = 0; i < 120; i++) combat(g);
	assert.equal(e.k, 5);
	hit(g, t, e, 1);
	assert.equal(g.cash, cash);
	assert.equal(g.work[0], work);
	assert.equal(g.enemies.length, 2);
});
test("clear PETG scans expire unless permanently identified", () => {
	const g = new Game(),
		r = g.place({ x: 25, y: 24 }, 3)!,
		e = g.spawn(pack(0, "C"));
	assert.ok(hidden(e));
	r.tiers[1] = 1;
	combat(g);
	assert.equal(e.scan, 90);
	r.tiers[1] = 0;
	for (let i = 0; i < 90; i++) combat(g);
	assert.ok(hidden(e));
	r.tiers[1] = 4;
	combat(g);
	assert.ok(e.identified);
});
test("plates absorb damage before shell", () => {
	const g = new Game(),
		t = tower({ x: 0, y: 0 }, 0, 1),
		e = g.spawn(pack(3, "RL"));
	hit(g, t, e, 2);
	assert.equal(e.armor, 4);
	assert.equal(e.k, 3);
	hit(g, t, e, 10);
	assert.equal(e.k, 1);
});
test("hybrid XP, permanent unlock, sandbox isolation", () => {
	const g = new Game();
	g.wave = 4;
	g.investment[0] = 1;
	g.investment[1] = 3;
	g.work[0] = 1;
	g.reward();
	assert.deepEqual(g.xp.map(Math.round), [110, 90, ...Array(18).fill(0)]);
	assert.ok(g.research(0, 0));
	assert.equal(decode(encode(g)).plans[0][0], 1);
	g.sandbox = true;
	const xp = g.xp.slice();
	g.reward();
	assert.deepEqual(g.xp, xp);
});
test("boss schedule, deterministic endless", () => {
	for (const w of [40, 60, 80, 100])
		assert.ok(groups(w, 1).some((e) => e.k === w / 20 + 8));
	assert.deepEqual(groups(166, 123), groups(166, 123));
});
test("tier five reserved while printing", () => {
	const g = new Game();
	g.sandbox = true;
	g.cash = 10000;
	const a = g.place({ x: 44, y: 23 }, 0)!,
		b = g.place({ x: 52, y: 23 }, 0)!;
	a.tiers[0] = b.tiers[0] = 4;
	g.play();
	g.upgrade(a, 0);
	assert.equal(g.lock(b, 0), "Already deployed");
});
test("legacy profile migration", () => {
	const data = { xp: [0, 25, 100, 550], playerXP: 42 };
	let h = 0;
	for (const c of JSON.stringify(data))
		h = Math.imul(h ^ c.charCodeAt(0), 16777619);
	const g = decode(JSON.stringify({ version: 1, data, hash: h >>> 0 }));
	assert.equal(g.playerXP, 42);
	assert.deepEqual(g.plans[3], [5, 5, 5]);
});
import waves from "../src/waves.json";
test("authored waves, defeat, victory after last spawn", () => {
	assert.equal(waves.length, 100);
	for (let i = 0; i < 100; i++) {
		const g = new Game();
		g.wave = i;
		assert.ok(!g.preview().includes("undefined"));
		g.play();
		assert.ok(g.pending.length > 0);
		assert.ok(g.pending.every((k) => k >= 0 && k % 100 < 14));
	}
	let g = new Game();
	g.play();
	g.lives = 1;
	g.spawn(1, length);
	g.step();
	assert.equal(g.status, "Line breached");
	g = new Game();
	g.wave = 39;
	g.play();
	g.pending = [];
	g.spawn(0);
	g.step();
	assert.equal(g.status, "");
	g.enemies = [];
	g.step();
	assert.equal(g.status, "Shipment secured");
});
import { paths, allowed } from "../src/paths";
import { activate } from "../src/combat";
test("120 active steps, 24 unique signatures and all six cross-path orders", () => {
	const active = [0, 1, 3, 5, 10, 17, 18, 19];
	assert.equal(active.flatMap((k) => paths[k]).length * 5, 120);
	assert.equal(
		new Set(active.flatMap((k) => paths[k]).map((p) => p[4])).size,
		24,
	);
	for (const k of active)
		for (let p = 0; p < 3; p++)
			for (let b = 0; b < 3; b++)
				if (p !== b) {
					const g = new Game();
					g.cash = 120000;
					g.sandbox = true;
					const t = g.place(k === 18 ? { x: 73, y: 35 } : { x: 25, y: 24 }, k)!;
					for (const i of [p, b, p, b, p, p, p]) assert.ok(g.upgrade(t, i));
					assert.ok(![0, 1, 2].some((i) => allowed(t, i)));
					g.play();
					activate(g, t);
					if ((k === 2 && p === 0) || (k === 3 && p === 1))
						assert.equal(t.cd, t.k === 3 ? 1800 : 750);
				}
});
import { decode, encode } from "../src/save";
test("replay and damaged backup", () => {
	const g = new Game();
	g.place({ x: 20, y: 23 }, 0);
	g.play();
	for (let i = 0; i < 110; i++) g.step();
	const h = decode(encode(g));
	for (let i = 0; i < 200; i++) {
		g.step();
		h.step();
	}
	assert.equal(g.hash(), h.hash());
	assert.throws(() => decode(encode(g).replace('"wave":1', '"wave":8')));
	g.sandbox = true;
	assert.throws(() => decode(encode(g)));
});
test("100 rounds on a fresh profile, then optional freeplay", () => {
	const g = new Game();
	g.configure(100);
	for (const [k, x] of [
		[0, 44],
		[1, 57],
		[2, 68],
	])
		g.place({ x, y: 23 }, k);
	for (let i = 1; i <= 100; i++) {
		if (i === 3) g.place({ x: 68, y: 23 }, 2);
		if (i >= 4 && !g.towers.some((t) => t.k === 3))
			g.place({ x: 106, y: 23 }, 3);
		for (const [idx, t] of g.towers.entries()) {
			let side = idx >= 4 ? 2 : 0;
			let alt = idx >= 4 ? 0 : 2;
			for (let j of [side, side, alt, alt, side, side, side]) {
				if (j === alt && t.tiers[alt] >= 2) continue;
				if (g.plans[t.k][j] === t.tiers[j]) g.research(t.k, j);
				g.upgrade(t, j);
			}
		}
		if (i > 30 && g.cash > 1500 && g.towers.length < 68) {
			for (let y of [35, 47, 59, 23]) {
				let ok = false;
				for (let x = 23; x < 109; x += 6)
					if (g.place({ x, y }, 1)) {
						ok = true;
						break;
					}
				if (ok) break;
			}
		}
		g.play();
		let n = 0;
		while (!g.paused && n++ < 6000) g.step();
		assert.equal(g.cleared, i);
		for (const t of g.towers) g.collect(t.id);
	}
	assert.equal(g.status, "Shipment secured");
	g.continue();
	g.play();
	assert.equal(g.wave, 101);
});
test("boss warning spawns reinforcements and the Recycler grants one discount", () => {
	const g = new Game();
	g.sandbox = true;
	g.cash = 120000;
	const t = g.place({ x: 25, y: 24 }, 3)!;
	for (let i = 0; i < 5; i++) g.upgrade(t, 2);
	const b = g.place({ x: 34, y: 23 }, 0)!;
	assert.equal(b.spent, 120);
	assert.equal(g.price(b, 0), 60);
	const e = g.spawn(10);
	e.hp = e.max * 0.62;
	hit(g, b, e, 1);
	assert.equal(e.warning, 36);
	for (let i = 0; i < 48; i++) combat(g);
	assert.equal(e.phase, 1);
	assert.ok(g.enemies.length > 1);
});
test("damage stays within range, pause preserves build time and 3x matches normal", () => {
	const g = new Game();
	g.place({ x: 110, y: 45 }, 1);
	g.play();
	const h = decode(encode(g));
	h.speed = 3;
	new Clock().advance(g, 3000);
	new Clock().advance(h, 1000);
	h.speed = 1;
	assert.equal(g.hash(), h.hash());
	assert.equal(g.towers[0].damage, 0);
});
test("Chill Zone price, stacking, duration, speed and snapshots", () => {
	const g = new Game();
	assert.ok(g.coolBend());
	assert.equal(g.cash, 650);
	assert.equal(g.rent, 175);
	assert.equal(g.coolBend(), false);
	g.play();
	g.paused = true;
	new Clock().advance(g, 500);
	assert.equal(g.chill, 450);
	const e = g.spawn(0, 100);
	e.x = 32;
	e.y = 35;
	combat(g);
	assert.ok(Math.abs(e.d - 100.09) < 0.0001);
	const restored = decode(encode(g));
	assert.equal(restored.rent, 175);
	g.paused = false;
	g.pending = Array(500).fill(0);
	for (let i = 0; i < 450; i++) g.step();
	assert.equal(g.chill, 0);
	assert.ok(g.coolBend());
	assert.equal(g.cash, 475);
});
test("new towers save and apply control, scanning, corrosion and production", () => {
	for (const k of [4, 5, 6, 7]) {
		const g = new Game();
		g.place({ x: 25, y: 24 }, k);
		const e = g.spawn(k === 5 ? pack(3, "C") : 3);
		combat(g);
		assert.ok(
			[!!e.slow, !!e.scan && !!e.scanned, !!e.corrosion, g.cash > 250][k - 4],
		);
		assert.equal(decode(encode(g)).towers[0].k, k);
	}
});
test("v2 save expands research without resetting the match", () => {
	const g = new Game();
	g.place({ x: 44, y: 23 }, 0);
	g.wave = 34;
	g.plans[1][1] = 3;
	const data = JSON.parse(JSON.stringify(g));
	delete data.chill;
	delete data.rentals;
	for (const key of ["xp", "work", "investment", "lastXP", "lifetime", "plans"])
		data[key].length = 4;
	let hash = 0;
	for (const c of JSON.stringify(data))
		hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
	const restored = decode(
		JSON.stringify({ version: 2, data, hash: hash >>> 0 }),
	);
	assert.equal(restored.wave, 34);
	assert.equal(restored.plans[1][1], 3);
	assert.equal(restored.plans.length, 20);
});
import { maps } from "../src/map";
import { samples } from "../src/voices";
import { capability } from "../src/paths";
test("four routes, liquid and land footprints", () => {
	for (const [m, layout] of maps.entries()) {
		const g = new Game().nextMatch(m, 40);
		g.cash = 10000;
		for (const { x, y } of layout.pools) {
			assert.match(g.reason({ x, y }, 0), /Land tower/);
			assert.equal(g.reason({ x, y }, 9), "");
			assert.ok(g.place({ x, y }, 8), layout.name + " " + x);
		}
		assert.match(g.reason({ x: 113, y: 32 }, 8), /molten/);
		const e = g.spawn(0, (layout.route.length - 1) / 4);
		combat(g);
		assert.equal(e.dead, true);
		assert.equal(decode(encode(g)).map, m);
	}
});
test("hub grants detection and plate damage only in range", () => {
	const g = new Game(),
		t = g.place({ x: 20, y: 24 }, 0)!;
	const e = g.spawn(pack(3, "CL"));
	combat(g);
	assert.equal(e.armor, 5);
	const hub = g.place({ x: 26, y: 24 }, 9)!;
	combat(g);
	assert.equal(e.armor, 4);
	assert.match(capability(t, true), /Hub detects/);
	g.sell(hub);
	t.cool = 0;
	combat(g);
	assert.equal(e.armor, 4);
});
test("Recycler drops wait for clicks, auto-collect only inside range, never twice", () => {
	const g = new Game();
	g.cash = 5000;
	const near = g.place({ x: 106, y: 23 }, 3)!,
		far = g.place({ x: 15, y: 50 }, 3)!;
	const initial = g.cash;
	g.play();
	g.pending = [];
	g.step();
	assert.equal(g.cash, initial + 78);
	assert.equal(g.collect(near.id), 20);
	assert.equal(g.collect(near.id), 0);
	assert.ok(g.deploy({ x: 96, y: 23 }, 0));
	g.drop(near, 2);
	assert.equal(g.cash, initial + 138);
	assert.equal(g.bins[far.id].count, 1);
	const copy = decode(encode(g));
	assert.equal(copy.collect(far.id), 20);
	assert.deepEqual(copy.inventory, [1, 0]);
});
test("chute reports banked and newly produced grams only to the collecting fixture", () => {
	const g = new Game();
	g.cash = 5000;
	const t = g.place({ x: 106, y: 23 }, 3)!;
	const payouts: number[][] = [];
	g.onIncome = (chute, grams) => payouts.push([chute.id, grams]);
	g.drop(t, 2);
	g.collect(t.id);
	assert.deepEqual(payouts, []);
	g.drop(t, 3);
	assert.ok(g.deploy({ x: 96, y: 23 }, 0));
	g.drop(t, 1);
	g.autoCollect();
	assert.deepEqual(payouts, [
		[g.fixtures[0].id, 60],
		[g.fixtures[0].id, 20],
	]);
});
test("map payout once and inventory survives restart", () => {
	for (const target of [40, 60, 80, 100]) {
		const g = new Game().nextMatch(2, target);
		g.wave = target - 1;
		g.play();
		g.pending = [];
		g.step();
		assert.equal(g.credits, 50 + (target - 40) * 1.25);
		g.continue();
		g.play();
		g.pending = [];
		g.step();
		assert.equal(g.credits, g.prize);
		assert.ok(g.purchase(0));
		const fresh = g.nextMatch(0, 40);
		assert.equal(fresh.credits, g.prize - 50);
		assert.deepEqual(fresh.inventory, [3, 0]);
	}
});
test("heroes deploy once, gain levels, activate and save", () => {
	for (let i = 0; i < 3; i++) {
		const g = new Game();
		g.hero = i;
		assert.ok(g.recruit({ x: 44, y: 23 }));
		assert.ok(!g.recruit({ x: 57, y: 23 }));
		for (let j = 0; j < 8; j++) {
			g.play();
			g.pending = [];
			g.step();
		}
		g.play();
		const e = g.spawn(2, 32);
		assert.ok(g.special());
		assert.ok(!g.special());
		assert.ok([g.champion!.active, e.freeze, e.freeze][i]);
		const copy = decode(encode(g));
		assert.equal(copy.hero, i);
		assert.equal(copy.champion!.xp, 8);
	}
});
test("distinct upgrade audio samples across all machines", () => {
	const ids = new Set<number>();
	for (let i = 0; i < 17; i++)
		for (const tiers of [
			[0, 0, 0],
			[2, 0, 0],
			[0, 2, 0],
			[0, 0, 3],
		]) {
			const clip = samples(i, tiers, 24000);
			assert.ok(clip.every(Number.isFinite));
			ids.add(clip[133]);
		}
	assert.equal(ids.size, 68);
});
test("production ramps with retention and investment, with finite bonuses", () => {
	const g = new Game(),
		r = g.place({ x: 106, y: 23 }, 3)!;
	for (let i = 1; i <= 4; i++) {
		g.play();
		g.pending = [];
		g.step();
		assert.equal(g.collect(r.id), i <= 3 ? 20 : 40);
	}
	r.tiers = [5, 0, 2];
	r.chain = 25;
	g.play();
	g.pending = [];
	g.step();
	assert.equal(g.collect(r.id), 1200);
	g.play();
	for (let i = 0; i < 100; i++) {
		const e = g.spawn(0);
		e.x = r.x;
		e.y = r.y;
		hit(g, r, e, 1);
	}
	assert.equal(g.collect(r.id), 120);
});
test("v3 profile expands to new machines without losing a match", () => {
	const g = new Game();
	g.wave = 34;
	g.place({ x: 44, y: 23 }, 0);
	const data = JSON.parse(JSON.stringify(g));
	for (const key of ["hero", "credits", "inventory", "fixtures", "map", "bins"])
		delete data[key];
	for (const key of ["work", "investment", "lastXP", "lifetime", "plans", "xp"])
		data[key].length = 8;
	let hash = 0;
	for (const ch of JSON.stringify(data))
		hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
	const copy = decode(JSON.stringify({ version: 3, data, hash: hash >>> 0 }));
	assert.equal(copy.wave, 34);
	assert.equal(copy.xp.length, 20);
	assert.deepEqual(copy.inventory, [2, 0]);
});
test("mature supply contracts and capped lab payments", () => {
	const g = new Game(),
		r = g.place({ x: 106, y: 23 }, 3)!;
	r.left = 0;
	r.chain = 25;
	r.tiers = [2, 0, 5];
	g.produce(r, true);
	assert.equal(g.collect(r.id), 1160);
	r.tiers = [2, 5, 0];
	g.play();
	const cash = g.cash;
	activate(g, r);
	activate(g, r);
	assert.equal(g.cash, cash + 2000);
	assert.equal(r.cd, 1800);
	for (let i = 0; i < 2; i++) {
		r.cd = 0;
		activate(g, r);
	}
	assert.equal(g.cash, cash + 4000);
});
test("grab once, save during flight, land on the selected belt and trigger a sonic combo", () => {
	const g = new Game();
	g.cash = 2000;
	const claw = g.place({ x: 25, y: 23 }, 10)!;
	Object.assign(claw, { landing: 20, tiers: [0, 0, 3] });
	const boat = g.spawn(9, 18),
		boss = g.spawn(10, 19);
	combat(g);
	assert.equal(boat.tow, 15);
	assert.equal(boss.tow, undefined);
	const h = decode(encode(g));
	h.enemies.pop();
	for (let i = 0; i < 15; i++) combat(h);
	const target = h.enemies[0];
	assert.equal(target.d, 5);
	assert.equal(target.x, 17);
	h.towers[0].cool = 0;
	h.place({ x: 19, y: 23 }, 11);
	combat(h);
	assert.equal(target.tow, 0);
	assert.equal(target.hp, 4);
});
test("scatter stays close and collects exactly once across saves", () => {
	const g = new Game(),
		r = g.place({ x: 25, y: 24 }, 3)!;
	for (let i = 0; i < 30; i++) g.drop(r, 1);
	const h = decode(encode(g)),
		cs = h.bins[r.id].curls!;
	assert.equal(cs.length, 8);
	for (const c of cs) assert.ok(Math.hypot(c.x - r.x, c.y - r.y) <= 7.301);
	const first = cs[0],
		n = h.collect(r.id, first);
	assert.equal(h.collect(r.id, first), 0);
	assert.equal(n + h.collect(r.id), 600);
});
test("version 4 profiles keep heroes and XP with two added slots", () => {
	const g = new Game();
	g.hero = 0;
	g.recruit({ x: 25, y: 23 });
	g.xp[3] = 150;
	for (const list of [
		g.work,
		g.investment,
		g.lifetime,
		g.lastXP,
		g.xp,
		g.plans,
	])
		list.length = 10;
	const copy = decode(JSON.stringify({ version: 4, data: g, hash: g.hash() }));
	assert.equal(copy.champion?.k, 12);
	assert.equal(copy.xp[3], 150);
	assert.equal(copy.plans.length, 20);
});
import { bendRadius, dist, terrain, footprint, fits } from "../src/map";
test("each belt meets minimum centreline radius with clearance for both guides", () => {
	for (const { route: r, name } of maps) {
		for (let i = 1; i < r.length - 1; i++) {
			const a = r[i - 1],
				b = r[i],
				c = r[i + 1],
				cross = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y));
			assert.ok(dist(a, b) > 0.18 && dist(a, b) < 0.3, name);
			if (cross > 1e-9)
				assert.ok(
					(dist(a, b) * dist(b, c) * dist(a, c)) / (2 * cross) >=
						bendRadius - 1e-6,
					name,
				);
		}
	}
});
test("arcade backups remap enemy progress and drop targets once", () => {
	const g = new Game().nextMatch(3, 40);
	const claw = g.place({ x: 36, y: 17 }, 10)!;
	Object.assign(claw, { landing: 72 });
	g.spawn(1, 182);
	for (const row of [g.xp, g.plans, g.work, g.lastXP, g.investment, g.lifetime])
		row.length = 12;
	const migrated = decode(
		JSON.stringify({ version: 5, data: g, hash: g.hash() }),
	);
	assert.equal(migrated.enemies[0].d, (maps[3].route.length - 1) / 8);
	assert.equal(
		migrated.towers[0].landing,
		Math.round((72 * (maps[3].route.length - 1)) / 1456),
	);
	assert.equal(decode(encode(migrated)).hash(), migrated.hash());
});
test("molten basin edges follow the map and keep the conveyor clear", () => {
	maps.forEach(({ pools, route }, index) => {
		for (const { edges } of pools)
			for (const { q, dx, dy } of edges) {
				for (let j = 0; j <= 20; j++) {
					const p = { x: q.x + (dx * j) / 20, y: q.y + (dy * j) / 20 };
					assert.match(terrain(p, index, 8), /entire base/);
					assert.match(terrain(p, index, 0), /entire base/);
					assert.ok(route.every((a) => dist(p, a) > 2.55));
				}
			}
	});
});
test("both economy machines have four times the area and symmetric clearance", () => {
	for (const k of [3, 7]) {
		const g = new Game();
		g.cash = 5000;
		assert.equal(footprint(k) ** 2, 4 * footprint(0) ** 2);
		assert.ok(g.reason({ x: 44, y: 23 }, k));
		assert.ok(g.place({ x: 106, y: 23 }, k));
		assert.ok(g.reason({ x: 112, y: 23 }, 0));
		assert.ok(g.reason({ x: 106, y: 31 }, k));
		assert.equal(g.reason({ x: 106, y: 31 }, 0), "");
		const h = new Game();
		h.cash = 5000;
		h.place({ x: 112, y: 23 }, 0);
		assert.ok(h.reason({ x: 106, y: 23 }, k));
	}
});
test("claw upgrades unlock XL and Industrial separately and never the two larger bosses", () => {
	for (const tier of [3, 4, 5])
		for (const kind of [10, 11, 12, 13]) {
			const g = new Game(),
				t = g.place({ x: 25, y: 23 }, 10)!;
			t.tiers[2] = tier;
			const boat = g.spawn(kind, 18);
			combat(g);
			assert.equal(!!boat.tow, kind <= tier + 6);
			if (boat.tow) {
				for (let i = 0; i < 15; i++) combat(g);
				t.cool = 0;
				combat(g);
				assert.equal(boat.tow, 0);
			}
		}
});
test("medals are independent per map and wave setting, and survive freeplay, replays and saves", () => {
	let g = new Game();
	for (let m = 0; m < maps.length; m++)
		for (const [i, target] of [40, 60, 80, 100].entries()) {
			g = g.nextMatch(m, target);
			g.wave = target - 1;
			g.play();
			g.pending = [];
			g.step();
			g.continue();
			g = decode(encode(g));
			assert.equal(g.medals[m], (1 << (i + 1)) - 1);
			if (m + 1 < maps.length) assert.equal(g.medals[m + 1], 0);
		}
	assert.ok(g.medals.every((bits) => bits === 15));
	const sandbox = new Game();
	sandbox.sandbox = true;
	sandbox.wave = 39;
	sandbox.play();
	sandbox.pending = [];
	sandbox.step();
	assert.ok(sandbox.medals.every((bits) => bits === 0));
});
test("advanced and expert progressively reduce usable sites and belt length", () => {
	const sites = maps.map((_, m) => {
		let count = 0;
		for (let x = 5; x <= 115; x++)
			for (let y = 12; y <= 68; y++) {
				const p = { x, y };
				if (!terrain(p, m, 9) && fits(p, [], m)) count++;
			}
		return count;
	});
	assert.ok(sites[4] < Math.min(...sites.slice(0, 4)) && sites[5] < sites[4]);
	assert.ok(
		maps[4].route.length <
			Math.min(...maps.slice(0, 4).map((m) => m.route.length)) &&
			maps[5].route.length < maps[4].route.length,
	);
});

test("recap keeps sold tower pops and excludes sale refunds from earnings", () => {
	const g = new Game(), t = tower({ x: 10, y: 10 }, 0, 1);
	Object.assign(t, { left: 0, damage: 73, kills: 25 });
	g.towers.push(t);
	g.pay(48);
	g.sell(t);
	const restored = decode(encode(g));
	assert.equal(restored.earned, 48);
	assert.deepEqual(restored.recap(), { kills: 25, damage: 73, best: 25, kind: 0 });
});
