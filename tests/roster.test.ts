import test from "node:test";
import assert from "node:assert/strict";
import { Game, Clock } from "../src/sim";
import { maps, terrain } from "../src/map";
import { heroLevel } from "../src/towers";
import { cast, corrupt, poolIndex, feed } from "../src/systems";
import {
	capacity,
	network,
	override,
	runFarms,
	spawnBot,
	salvage,
} from "../src/fleet";
import { encode, decode } from "../src/save";
import { combat } from "../src/combat";
import { roster, prices } from "../src/catalog";
function setup() {
	const g = new Game();
	g.cash = 500000;
	return g;
}
test("eight rack towers • new run uses Glitch and preserves the launch budget", () => {
	const g = new Game();
	assert.equal(roster.length, 8);
	assert.equal(g.hero, 1);
	assert.ok(g.recruit({ x: 25, y: 23 }));
	assert.equal(g.cash, 100);
});
test("sub anchors stay liquid and submerged sonar identifies without attacking", () => {
	const g = setup();
	assert.ok(!g.place({ x: 25, y: 23 }, 18));
	const s = g.place({ x: 73, y: 35 }, 18)!;
	s.dive = true;
	const e = g.spawn(103, 62);
	for (let i = 0; i < 150; i++) {
		g.step();
		combat(g);
		assert.equal(poolIndex(g, s), 0);
		assert.equal(terrain(s, g.map, 18), "");
	}
	assert.equal(s.damage, 0);
	assert.ok(e.scan || e.identified);
	for (const m of maps)
		assert.ok(m.pools.some((p) => !terrain(p, maps.indexOf(m), 18)));
});
test("nearby pool feeds the cannon and the coating persists through a save", () => {
	const g = setup();
	const t = g.place({ x: 73, y: 23 }, 19)!;
	assert.ok(t);
	assert.equal(feed(g, t), 0);
	t.feed = true;
	const e = g.spawn(9, 61);
	combat(g);
	assert.ok(e.burn);
	assert.equal(e.coat, 1);
	assert.ok(g.zones.length);
	const copy = decode(encode(g));
	assert.equal(copy.hash(), g.hash());
	assert.ok(copy.temperatures[0] > 0);
});
test("farm timers, paid scrap, capacity and bounded post-wave preparation", () => {
	const g = setup();
	const f = g.place({ x: 106, y: 23 }, 17)!,
		s = f.squad!;
	assert.equal(g.champion, undefined);
	assert.equal(capacity(f), 2);
	for (let i = 0; i < 239; i++) runFarms(g);
	assert.equal(s.bots.length, 0);
	runFarms(g);
	assert.equal(s.bots.length, 1);
	const p = { x: 106, y: 22 };
	s.scrap.push(p);
	salvage(g, f, p);
	salvage(g, f, p);
	assert.equal(s.bank, 60);
	g.play();
	g.pending = [];
	g.step();
	assert.equal(g.prep, 150);
	const clock = new Clock();
	clock.advance(g, 6000);
	assert.equal(g.prep, 0);
	const n = s.progress;
	clock.advance(g, 2000);
	assert.equal(s.progress, n);
	assert.equal(decode(encode(g)).hash(), g.hash());
});
test("network, override, temporary units, meltdown and shared lock", () => {
	const g = setup();
	const fs = [
		{ x: 106, y: 23 },
		{ x: 96, y: 16 },
		{ x: 96, y: 30 },
	].map((p, i) => {
		const f = g.place(p, 17)!;
		assert.ok(f);
		f.tiers[i] = 5;
		return f;
	});
	g.play();
	runFarms(g);
	assert.equal(network(g, fs[0]).length, 3);
	override(g, fs[0]);
	assert.equal(fs[1].squad!.lock, 3600);
	spawnBot(fs[0]);
	spawnBot(fs[0]);
	const bot = fs[0].squad!.bots[1];
	assert.ok(bot.excess);
	for (let i = 0; i < 450; i++) runFarms(g);
	assert.ok(bot.life > 0);
	for (let i = 0; i < 300; i++) runFarms(g);
	assert.ok(!fs[0].squad!.bots.includes(bot));
});
test("Glitch has three independent abilities and recovers normal belt direction", () => {
	const g = setup();
	g.recruit({ x: 25, y: 23 });
	const h = g.champion!;
	h.xp = 85;
	assert.equal(heroLevel(h), 20);
	g.play();
	const e = g.spawn(3, 11);
	corrupt(g, e, 100);
	assert.ok(e.hacked);
	for (let i = 0; i < 3; i++) {
		assert.ok(cast(g, h, i));
		assert.ok(!cast(g, h, i));
	}
	for (let i = 0; i < 190; i++) combat(g);
	assert.equal(h.rewind, 0);
	const late = g.spawn(12, 5);
	combat(g);
	assert.ok(late.d > 5);
});
test("every new capstone activates, cools down and saves mid-wave", () => {
	for (const id of Object.keys(prices).map(Number))
		for (let p = 0; p < 3; p++) {
			const g = setup(),
				t = g.place(id === 18 ? { x: 73, y: 35 } : { x: 106, y: 23 }, id)!;
			t.tiers[p] = 5;
			t.tiers[(p + 1) % 3] = 2;
			g.play();
			g.spawn(12, 73);
			g.step();
			assert.ok(cast(g, t, p));
			assert.ok(!cast(g, t, p));
			for (let i = 0; i < 120; i++) g.step();
			const copy = decode(encode(g));
			assert.equal(copy.hash(), g.hash());
			for (let i = 0; i < 40; i++) {
				g.step();
				copy.step();
			}
			assert.equal(copy.hash(), g.hash());
		}
});

test("Riveter and Cutter actives respect cooldowns and survive reload", () => {
	for (const id of [0, 1]) for (const p of [0, 1, 2]) {
		const g = setup();
		const t = g.place({ x: 106, y: 23 }, id)!;
		t.tiers[p] = 5;
		g.play();
		const e = g.spawn(12, 73);
		Object.assign(e, { x: t.x, y: t.y });
		assert.ok(cast(g, t));
		assert.ok(!cast(g, t));
		if (!id && !p) assert.equal(e.mark, 240);
		assert.ok(t.active && t.cd);
		g.step();
		assert.equal(decode(encode(g)).hash(), g.hash());
	}
});
test("Recycler pays in collectible drops and empty casts spend no cooldown", () => {
	for (const p of [0, 2]) {
		const g = setup();
		const t = g.place({ x: 106, y: 23 }, 3)!;
		t.tiers[p] = 5;
		g.play();
		assert.ok(!cast(g, t));
		assert.equal(t.cd, 0);
		if (!p) Object.assign(g.spawn(12, 73), { x: t.x, y: t.y });
		else {
			const other = g.place({ x: 96, y: 23 }, 0)!;
			other.left = 0;
		}
		const cash = g.cash;
		assert.ok(cast(g, t));
		assert.ok(!cast(g, t));
		assert.equal(g.cash, cash);
		assert.equal(g.collect(t.id), p ? 40 : 20);
	}
});
