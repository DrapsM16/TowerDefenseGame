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
		r = g.place({ x: 20, y: 24 }, 3)!,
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
	g.investment = [1, 3, 0, 0];
	g.work = [1, 0, 0, 0];
	g.reward();
	assert.deepEqual(g.xp.map(Math.round), [110, 90, 0, 0]);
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
test("60 steps, 12 unique signatures and all six cross-path orders", () => {
	assert.equal(paths.flat(1).length * 5, 60);
	assert.equal(new Set(paths.flat(1).map((p) => p[4])).size, 12);
	for (let k = 0; k < 4; k++)
		for (let p = 0; p < 3; p++)
			for (let b = 0; b < 3; b++)
				if (p !== b) {
					const g = new Game();
					g.cash = 10000;
					g.sandbox = true;
					const t = g.place({ x: 25, y: 23 }, k)!;
					for (const i of [p, b, p, b, p, p, p]) assert.ok(g.upgrade(t, i));
					assert.ok(![0, 1, 2].some((i) => allowed(t, i)));
					g.play();
					activate(g, t);
					if ((k === 2 && p === 0) || (k === 3 && p === 1))
						assert.equal(t.cd, 750);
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
			g.place({ x: 53, y: 35 }, 3);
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
	}
	assert.equal(g.status, "Shipment secured");
	g.continue();
	g.play();
	assert.equal(g.wave, 101);
});
test("boss warning spawns reinforcements and the Recycler grants one discount", () => {
	const g = new Game();
	g.sandbox = true;
	g.cash = 10000;
	const t = g.place({ x: 23, y: 23 }, 3)!;
	for (let i = 0; i < 5; i++) g.upgrade(t, 2);
	const b = g.place({ x: 30, y: 23 }, 0)!;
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
