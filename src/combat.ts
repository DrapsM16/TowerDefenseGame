import { at, dist, length, type Point } from "./map";
import type { Game } from "./sim";
import { range, type Tower } from "./towers";
export const kinds = [
	"Cube",
	"Spaghetti",
	"Benchy",
	"TPU",
	"Medic",
	"Carbon",
	"PETG",
	"Drone",
	"Jammed Extruder",
	"Rogue Forklift",
];
export function enemy(k: number, id: number, w: number, d = 0) {
	const [base, v, armor] = [
		[7, 6, 0],
		[5, 11, 0],
		[14, 6, 0],
		[22, 7, 0],
		[25, 5, 2],
		[48, 4, 3],
		[19, 8, 0],
		[14, 10, 1],
		[550, 2.6, 4],
		[1800, 2.1, 7],
	][k];
	const max = Math.ceil(
		base * (1 + w * 0.053 + Math.max(0, w - 20) ** 2 * 0.008),
	);
	return {
		...at(d),
		d,
		k,
		id,
		hp: max,
		max,
		v,
		armor,
		slow: 0,
		freeze: 0,
		mark: 0,
		brittle: false,
		phase: 0,
		warning: 0,
		dead: false,
		hidden: k === 6,
	};
}
export type Enemy = ReturnType<typeof enemy>;
export type Fx = {
	a: Point;
	b: Point;
	k: number;
	life: number;
	tiers?: number[];
	lane?: number;
};
export const ready = (t: Tower) => !t.left || t.path >= 0;
function earn(g: Game, t: Tower, n: number) {
	t.xp += n;
	g.xp[t.k] += n;
}
function hit(g: Game, t: Tower, e: Enemy, power: number, extra = true) {
	if (e.dead) return;
	const [a, b, c] = t.tiers;
	const damage = Math.min(
		e.hp,
		Math.max(
			0.5,
			power *
				(e.mark ? 1.5 : 1) *
				(e.k === 3 && t.k === 0 ? 0.55 : 1) *
				(e.brittle && t.k === 0 ? 1.8 : 1) -
				Math.max(0, e.armor - (t.k === 0 ? c : t.k === 1 ? a : 0)),
		),
	);
	e.hp -= damage;
	t.damage += damage;
	earn(g, t, damage * 0.35);
	if (e.hp > 0) return;
	e.dead = true;
	t.kills++;
	g.cash += e.k >= 8 ? 150 : e.k === 5 ? 12 : 6;
	if (e.k === 2)
		for (const offset of [0, 2]) g.spawn(0, Math.max(0, e.d - offset));
	for (const r of g.towers)
		if (r.k === 3 && r.tiers[0] === 5 && dist(r, e) <= range(r)) {
			g.cash += 3;
			earn(g, r, 1);
		}
	if (extra)
		for (const q of g.enemies)
			if (!q.dead && dist(q, e) < 6) {
				if (t.k === 0 && c === 5 && e.armor) hit(g, t, q, 36, false);
				if (e.freeze && g.towers.some((z) => z.k === 2 && z.tiers[1] === 5))
					q.freeze = 24;
			}
	if (b === 5 && t.k === 0) t.cool = 1;
}
export function activate(g: Game, t: Tower) {
	if (!g.running || g.paused || t.cd || !ready(t)) return;
	if (t.k === 2 && t.tiers[0] === 5) {
		for (const e of g.enemies) e.freeze = e.k >= 8 ? 20 : 110;
	} else if (t.k === 3 && t.tiers[1] === 5) t.active = 240;
	else return;
	t.cd = 750;
}
function attack(g: Game, t: Tower) {
	if (!ready(t)) return;
	if (t.cd) t.cd--;
	if (t.active) t.active--;
	const [a, b, c] = t.tiers;
	if (t.k === 3) {
		if (--t.cool <= 0) {
			const n = 6 + 2 * a + c;
			g.cash += n;
			earn(g, t, n * 0.6);
			t.cool = 150 - 12 * b;
		}
		return;
	}
	if (--t.cool > 0) return;
	const targets = g.enemies.filter(
		(e) =>
			!e.dead &&
			(!e.hidden || t.k === 1 || a >= 2) &&
			(e.k !== 7 || t.k !== 2) &&
			dist(t, e) <= range(t),
	);
	if (!targets.length) {
		t.chain = 0;
		return;
	}
	const score = (e: Enemy) =>
		[
			e.d,
			-e.d,
			e.hp,
			-e.hp,
			-dist(e, t),
			e.v,
			e.armor,
			Number(e.k >= 8),
			t.mode === 8 ? targets.filter((f) => dist(e, f) < 5).length : 0,
		][t.mode];
	targets.sort((u, v) => score(v) - score(u) || v.d - u.d || u.id - v.id);
	const first = targets[0];
	t.aim = Math.atan2(first.y - t.y, first.x - t.x);
	t.chain = t.focus === first.id || t.k === 0 ? t.chain + 1 : 1;
	t.focus = first.id;
	const helpers = g.towers.filter(
		(r) =>
			r.k === 3 &&
			ready(r) &&
			dist(r, t) <= range(r) &&
			(r.tiers[1] || r.active),
	);
	const boost = helpers.reduce(
		(m, r) => Math.max(m, r.active ? 2 : 1 + r.tiers[1] * 0.06),
		1,
	);
	for (const h of helpers) earn(g, h, 0.4 / helpers.length);
	t.cool = Math.max(2, Math.round([18, 8, 28][t.k] / (1 + b * 0.27)));
	let power = [8, 5, 3][t.k] * (1 + c * 0.5 + a * 0.16) * boost;
	if (t.k === 1 && a === 5) power *= 1 + Math.min(5, t.chain * 0.2);
	for (const e of targets.slice(
		0,
		t.k === 2
			? 4 + b
			: t.k === 1 && b === 5
				? 4
				: t.k === 0 && b === 5 && t.chain >= 3
					? 3
					: 1,
	)) {
		if (e.dead) continue;
		g.fx.push({
			a: { x: t.x, y: t.y },
			b: { x: e.x, y: e.y },
			k: t.k,
			life: 6,
			tiers: [a, b, c],
			lane: t.k === 0 ? t.chain : targets.indexOf(e),
		});
		if (t.k === 0 && a === 5) e.mark = 100;
		if (t.k === 1 && c === 5)
			g.trails.push({ x: e.x, y: e.y, life: 90, id: t.id });
		if (t.k === 2) {
			if (!e.slow) earn(g, t, 1);
			e.slow = 30 + a * 10;
			if (b >= 3 && t.chain % 3 === 0) e.freeze = 16;
			if (c >= 2) e.armor = Math.max(0, e.armor - 1);
			if (c === 5) {
				e.brittle = true;
				e.armor = 0;
			}
		}
		hit(g, t, e, power);
	}
}
export function combat(g: Game) {
	g.fx = g.fx.filter((f) => --f.life > 0);
	g.trails = g.trails.filter((f) => --f.life > 0);
	for (const e of g.enemies) {
		if (e.k === 4 && g.tick % 30 === 0)
			for (const q of g.enemies)
				if (q !== e && !q.dead && dist(q, e) < 7)
					q.hp = Math.min(q.max, q.hp + 4);
		if (e.hidden) {
			const sensor = g.towers.find(
				(t) =>
					ready(t) && (t.k === 1 || t.tiers[0] >= 2) && dist(t, e) < range(t),
			);
			if (sensor) {
				e.hidden = false;
				earn(g, sensor, 2);
			}
		}
		if (e.k >= 8) {
			if (e.warning) {
				if (!--e.warning) {
					e.phase++;
					for (let i = 0; i < 3; i++)
						g.spawn(e.k === 8 ? 1 : 3, Math.max(0, e.d - i * 3));
				}
			} else if (e.phase < 2 && e.hp / e.max < 0.7 - e.phase * 0.35)
				e.warning = 48;
		}
		if (e.mark) e.mark--;
		if (e.freeze) e.freeze--;
		else
			e.d +=
				(e.v / 30) *
				(e.slow ? 0.5 : 1) *
				(e.warning ? 0.45 : 1 + e.phase * 0.25);
		if (e.slow) e.slow--;
		Object.assign(e, at(e.d));
		if (e.d >= length) {
			e.dead = true;
			g.lives = Math.max(0, g.lives - (e.k >= 8 ? 200 : Math.ceil(e.hp / 5)));
		}
	}
	for (const t of g.towers) attack(g, t);
	if (g.tick % 6 === 0)
		for (const r of g.trails) {
			const t = g.towers.find((z) => z.id === r.id);
			if (t) for (const e of g.enemies) if (dist(r, e) < 3) hit(g, t, e, 3);
		}
	g.enemies = g.enemies.filter((e) => !e.dead);
}
