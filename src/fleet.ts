import type { Game } from "./sim";
import { dist, maps, type Point } from "./map";
import { heroLevel, spec, type Tower } from "./towers";
import { credit, hidden, hit, ready } from "./combat";
import { buff, corrupt, priority, shot } from "./systems";
type Bot = Point & {
	hp: number;
	max: number;
	kind: string;
	cd: number;
	age: number;
	repair: number;
	returning: boolean;
	hold: number[];
	life: number;
	excess: boolean;
};
export type Squad = {
	bots: Bot[];
	scrap: Point[];
	progress: number;
	bank: number;
	stance: number;
	form: number;
	boost: number;
	lock: number;
	links: number[];
	pulse: number;
	intercepts: number;
};
export function closest(g: Game, p: Point) {
	const r = maps[g.map].route;
	let best = 0;
	for (let i = 1; i < r.length; i++)
		if (dist(p, r[i]) < dist(p, r[best])) best = i;
	return best;
}
export function initFarm(g: Game, t: Tower) {
	t.landing = closest(g, t);
	t.squad = {
		bots: [],
		scrap: [],
		progress: 0,
		bank: 0,
		stance: 1,
		form: 0,
		boost: 0,
		lock: 0,
		links: [],
		pulse: 0,
		intercepts: 0,
	};
}
function squad(t: Tower) {
	if (!t.squad) throw Error("Missing Print Farm state");
	return t.squad;
}
export function network(g: Game, t: Tower) {
	const group = [t],
		farms = g.towers.filter((q) => q.k === 17 && ready(q));
	for (const f of group)
		for (const other of farms)
			if (
				!group.includes(other) &&
				dist(f, other) <= (buff(g, f).detect || buff(g, other).detect ? 44 : 30)
			)
				group.push(other);
	return group;
}
export const complete = (group: Tower[]) =>
	[0, 1, 2].every((p) => group.some((q) => q.tiers[p] === 5));
export function override(g: Game, t: Tower) {
	const group = network(g, t);
	if (
		!g.running ||
		g.paused ||
		!complete(group) ||
		group.some((q) => squad(q).lock)
	)
		return;
	for (const q of group) {
		const s = squad(q);
		s.lock = 3600;
		s.boost = 450;
		for (const r of s.bots) {
			r.hp = r.max;
			r.returning = false;
			r.repair = 0;
		}
	}
}
export function capacity(t: Tower) {
	const [a, b, c] = t.tiers;
	return a >= 3
		? a === 5 && c === 2
			? 3
			: 1
		: b === 5
			? c === 2
				? 11
				: 7
			: c === 5
				? 13
				: c >= 2
					? 4
					: 2;
}
export function spawnBot(t: Tower, mini = false) {
	const [a, b, c] = t.tiers,
		s = squad(t),
		excess = s.bots.length >= capacity(t);
	const leader = !s.bots.some((r) =>
		["Titan", "Carrier", "Hive"].includes(r.kind),
	);
	const kind = mini
		? "Mini"
		: a === 5 && leader
			? "Titan"
			: a >= 3
				? "Mech"
				: b === 5 && leader
					? "Carrier"
					: b >= 3
						? "Drone"
						: c === 5 && leader
							? "Hive"
							: c === 5
								? "Mini"
								: "Bot";
	const max =
		(kind === "Titan"
			? 750
			: kind === "Mech"
				? 160
				: kind === "Mini"
					? 10
					: kind === "Hive"
						? 300
						: 25) * (a === 1 || a === 2 ? 2 : 1);
	const source =
		s.bots.find((r) => r.kind === "Carrier" || r.kind === "Hive") ?? t;
	s.bots.push({
		x: source.x,
		y: source.y,
		hp: max,
		max,
		kind,
		cd: 0,
		age: 0,
		repair: 0,
		returning: false,
		hold: [],
		life: mini ? 360 : 0,
		excess: !mini && excess,
	});
}
function blast(g: Game, t: Tower, r: Bot) {
	const size =
		r.kind === "Titan"
			? 4
			: r.kind === "Mini"
				? 0.5
				: r.kind === "Bot"
					? 1
					: 1.6;
	for (const e of [...g.enemies])
		if (!e.dead && dist(r, e) < 4 * size) hit(g, t, e, 10 * size * size);
	g.events.push({ x: r.x, y: r.y, life: 11, k: 3, kind: "metal" });
}
export function demolish(g: Game, t: Tower) {
	for (const r of t.squad?.bots ?? []) if (!r.repair) blast(g, t, r);
}
export function salvage(g: Game, t: Tower, p: Point) {
	const s = squad(t),
		i = s.scrap.indexOf(p);
	if (i < 0) return;
	s.scrap.splice(i, 1);
	const other =
		s.bots.length >= capacity(t)
			? network(g, t).find((q) => squad(q).bots.length < capacity(q))
			: undefined;
	const dest = other?.squad ?? s;
	dest.bank += 60;
	dest.pulse = s.pulse = 25;
}
export function move(p: Point, to: Point, v: number) {
	const d = dist(p, to) || 0.0001,
		f = Math.min(1, v / d);
	p.x += (to.x - p.x) * f;
	p.y += (to.y - p.y) * f;
}
export function runFarms(g: Game, prep = false) {
	const held = new Set<number>();
	for (const t of g.towers) {
		if (t.k !== 17 || !ready(t)) continue;
		if (!t.squad) initFarm(g, t);
		const s = squad(t),
			[a, b, c] = t.tiers,
			team = network(g, t),
			link = (n: number) => team.some((q) => q.tiers[n] === 5);
		s.links = team.slice(1).map((q) => q.id);
		const form = t.tiers.findIndex((n) => n >= 3),
			id = form < 0 ? 0 : form * 10 + (t.tiers[form] === 5 ? 5 : 3);
		if (s.form !== id) {
			s.form = id;
			s.progress = s.bots.length ? 150 : 0;
			for (const r of s.bots) {
				r.returning = true;
				r.hold = [];
				r.repair = -1;
			}
		}
		if (!prep) {
			if (s.lock) s.lock--;
			if (s.boost && !--s.boost)
				for (const r of s.bots) if (r.excess) r.life = 300;
			if (t.cd) t.cd = Math.max(0, t.cd - buff(g, t).cdr);
			if (t.active) t.active--;
		}
		if (s.pulse) s.pulse--;
		const rally = maps[g.map].route[t.landing ?? 0] ?? t,
			base = buff(g, t);
		const warm = maps[g.map].pools.some(
			(p) => dist(t, p) < 17 || dist(rally, p) < 12,
		);
		const speed =
			(c ? 1.3 : 1) *
			(link(2) ? 1.3 : 1) *
			(s.boost ? 2 : 1) *
			(base.over ? 1.5 : 1);
		for (const p of [...s.scrap])
			if (
				c >= 4 ||
				g.fixtures.some(
					(f) => !f.kind && (dist(f, p) <= 18 || dist(f, t) <= 18),
				)
			)
				salvage(g, t, p);
		if (
			(s.bots.length < capacity(t) || s.boost) &&
			!s.bots.some((r) => r.repair < 0)
		) {
			s.progress +=
				speed *
				(c === 5 ? 7 : b === 5 ? 4 : c >= 3 ? 2 : 1) *
				(warm && c === 5 ? 1.4 : 1);
			const spend = Math.min(s.bank, Math.max(0, 240 - s.progress));
			s.bank -= spend;
			s.progress += spend;
			if (s.progress >= 240) {
				spawnBot(t);
				s.progress = 0;
				g.onMachine?.(17, t.tiers);
			}
		}
		const candidates = g.enemies.filter((e) => !e.dead && !e.tow && !e.hacked);
		const stats = spec(t);
		for (const [i, r] of s.bots.entries()) {
			r.age++;
			if (!prep && r.life && !--r.life) {
				blast(g, t, r);
				r.hp = 0;
				continue;
			}
			if (r.returning) {
				const home =
					r.repair < 0
						? t
						: team.reduce((x, y) => (dist(r, x) < dist(r, y) ? x : y));
				move(r, home, 0.38);
				if (dist(r, home) < 1) {
					if (r.repair < 0) {
						r.hp = 0;
						continue;
					}
					if (dist(r, home) < 1 && home !== t) squad(home).pulse = 15;
					r.repair += speed;
					if (r.repair >= 120) {
						r.hp = r.max;
						r.repair = 0;
						r.returning = false;
						s.pulse = 25;
					}
				}
				continue;
			}
			const local = buff(g, r),
				air = b >= 3,
				canSee = b || link(1) || base.detect || local.detect;
			const targets = candidates.filter(
				(e) => !e.dead && (canSee || !hidden(e)),
			);
			const reach =
				(air ? 14 : 8) *
				(link(1) ? 1.2 : 1) *
				Math.max(local.range, base.range);
			const sorted = targets
				.filter((e) => (air && t.active) || dist(e, r) <= reach)
				.sort(
					(x, y) =>
						priority(y, r, air && t.active ? 2 : t.mode) -
						priority(x, r, air && t.active ? 2 : t.mode),
				);
			const first = sorted[0];
			r.hold = r.hold.filter((id) =>
				targets.some((e) => e.id === id && dist(r, e) < 2.8),
			);
			const theta = i * 2.4,
				offset = Math.min(air ? 7 : 4.6, Math.sqrt(i) * (air ? 2.25 : 1.44));
			const point = {
				x: rally.x + offset * Math.cos(theta),
				y: rally.y + offset * Math.sin(theta),
			};
			if (!r.hold.length) {
				const chase =
					first &&
					(air || s.stance === 0) &&
					dist(first, rally) < (air ? 18 : 10);
				move(
					r,
					chase
						? {
								x: first.x + (air ? offset * Math.cos(theta) : 0),
								y: first.y + (air ? offset * Math.sin(theta) : 0),
							}
						: point,
					c >= 3 ? 0.85 : air ? 0.48 : 0.22,
				);
			}
			if (prep) continue;
			let slots = a >= 3 ? 5 : 2;
			if (!air)
				for (const e of targets.sort(
					(x, y) =>
						Number(r.hold.includes(y.id)) - Number(r.hold.includes(x.id)),
				)) {
					if (dist(r, e) > 2.1 || held.has(e.id)) continue;
					if (e.k >= 10) {
						if (a < 4 || e.k > a + 6 || g.tick < (e.resist ?? 0)) continue;
						e.resist = g.tick + 210;
						e.blocks = (e.blocks ?? 0) + 1;
						e.freeze = Math.ceil(36 / e.blocks);
						e.slow = 90;
						r.hp -= 35;
						credit(g, t, 8);
						continue;
					}
					const weight = e.k >= 5 ? 2 : 1;
					if (weight > slots) {
						if (!e.squeeze) e.squeeze = 30;
						continue;
					}
					slots -= weight;
					held.add(e.id);
					if (!r.hold.includes(e.id)) {
						r.hold.push(e.id);
						s.intercepts++;
						credit(g, t, 2);
					}
					if (!e.freeze)
						r.hp -=
							(1 + e.k * 0.35 + e.armor * 0.01) *
							(link(0) ? 0.75 : 1) *
							(e.coat ? 0.65 : 1) *
							0.27;
					e.blocked = true;
					credit(g, t, 0.04);
				}
			if (c >= 4 && r.hp > 0) r.hp = Math.min(r.max, r.hp + 0.12);
			if (r.hp <= 0) {
				if (r.kind !== "Mini" && !r.excess) s.scrap.push({ x: r.x, y: r.y });
				continue;
			}
			if (r.hp <= r.max * 0.2 && r.kind !== "Mini") {
				r.returning = true;
				r.hold = [];
				continue;
			}
			if (--r.cd <= 0 && first) {
				r.cd = Math.max(
					2,
					Math.round(
						stats.period /
							(s.boost ? 2 : 1) /
							Math.max(local.speed, base.speed) /
							(air && warm ? 1.25 : 1),
					),
				);
				const n = r.kind === "Titan" ? 3 : r.kind === "Mech" ? 2 : 1;
				for (let j = 0; j < n; j++) {
					const e = sorted[j] ?? first;
					if (e.dead) continue;
					const melee = dist(e, r) < 2.3 && !air;
					const power =
						stats.damage *
						(melee
							? (a >= 2 ? 2 : 1.2) *
								(warm && a === 5 ? 1.5 : 1) *
								(link(0) ? 1.25 : 1)
							: 1) *
						(r.kind === "Mini" ? 4 : air && b === 5 ? 8 : 1) *
						(a === 5 && r.kind === "Mech" ? 0.14 : 1);
					if (b >= 4) e.mark = 60;
					if (g.champion?.k === 13 && heroLevel(g.champion) >= 11)
						corrupt(g, e, 4);
					shot(g, t, e, r);
					hit(
						g,
						t,
						e,
						power * (local.detect && !base.detect && e.armor ? 2 : 1),
					);
				}
				g.onMachine?.(17, t.tiers);
			}
		}
		s.bots = s.bots.filter((r) => r.hp > 0);
	}
}
