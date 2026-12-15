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
test("leak, splits, healing, resistance and detection", () => {
	let g = new Game();
	g.spawn(0, length);
	combat(g);
	assert.equal(g.lives, 198);
	const t = g.place({ x: 20, y: 23 }, 0)!;
	g.spawn(2).hp = 1;
	combat(g);
	assert.equal(g.enemies.length, 2);
	g.enemies = [];
	g.spawn(4);
	let e = g.spawn(3);
	e.hp -= 1;
	t.cool = 0;
	combat(g);
	assert.ok(e.hp > 14 && e.hp <= e.max);
	g.enemies = [];
	let h = g.spawn(6);
	t.cool = 0;
	combat(g);
	assert.equal(h.hp, h.max);
	g.place({ x: 15, y: 23 }, 1);
	combat(g);
	assert.equal(h.hidden, false);
	assert.ok(h.hp < h.max);
});
import waves from "../src/waves.json";
test("authored waves, defeat, victory after last spawn", () => {
	assert.equal(waves.length, 40);
	for (let i = 0; i < 40; i++) {
		const g = new Game();
		g.wave = i;
		assert.ok(!g.preview().includes("undefined"));
		g.play();
		assert.ok(g.pending.length > 0);
		assert.ok(g.pending.every((k) => k >= 0 && k < 10));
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
test("40 waves on a fresh profile with normal placement and XP gates", () => {
	const g = new Game();
	for (const [x, k] of [
		[44, 0],
		[57, 1],
		[68, 2],
	])
		g.place({ x, y: 23 }, k);
	for (let w = 1; w <= 40; w++) {
		for (const t of g.towers)
			for (const i of [0, 0, 2, 2, 0, 0, 0])
				if (i !== 2 || t.tiers[2] < 2) g.upgrade(t, i);
		g.play();
		let count = 0;
		while (!g.paused && count++ < 6000) g.step();
		assert.equal(g.cleared, w);
	}
	assert.equal(g.status, "Shipment secured");
	const pay = g.cash;
	g.play();
	assert.equal(g.cash, pay);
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
	const e = g.spawn(8);
	e.hp = e.max * 0.62;
	combat(g);
	assert.equal(e.warning, 48);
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
