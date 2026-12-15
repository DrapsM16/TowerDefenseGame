import { buff, corrupt, land, operate, updateSystems } from "./systems";
import { heroLevel } from "./towers";
import { at, dist, maps, type Point } from "./map";
import type { Game } from "./sim";
import { range, spec, type Tower } from "./towers";
import { contents, hull, scaling, speeds } from "./line";
export { kinds } from "./line";
export function enemy(code: number, id: number, w: number, d = 0, map = 0) {
	const k = code % 100,
		flags = Math.floor(code / 100) % 10,
		[hpScale, speed] = scaling(w);
	const max = hull[k] * hpScale,
		armor =
			Math.max(
				[0, 5, 15, 40, 100][Math.floor(code / 1000)] || 0,
				[0, 500, 2500, 10000][k - 10] || 0,
			) * hpScale;
	return {
		...at(d, map),
		d,
		k,
		id,
		hp: max,
		max,
		scale: hpScale,
		v: speeds[k] * 6 * speed,
		armor,
		full: armor,
		slow: 0,
		freeze: 0,
		mark: 0,
		corrosion: 0,
		heat: 0,
		phase: 0,
		warning: 0,
		dead: false,
		clear: !!(flags & 1),
		heal: !!(flags & 2),
		scan: 0,
		identified: false,
		cloak: 0,
		repair: 0,
		top: k,
		floor: k,
		low: max,
		slowPaid: false,
		scanPaid: false,
	};
}
export type Enemy = ReturnType<typeof enemy> & {
	tow?: number;
	hold?: number;
	grabs?: number;
	immunity?: number;
	blocked?: boolean;
	blocks?: number;
	resist?: number;
	squeeze?: number;
	virus?: number;
	converted?: boolean;
	hacked?: number;
	coat?: number;
	burn?: number;
	burner?: number;
	dye?: number;
	glue?: number;
	sonar?: number;
	drag?: number;
	resonate?: number;
	scanned?: boolean;
	scanner?: number;
	analysis?: number;
	optic?: number;
	crit?: number;
	weak?: number;
	fromX?: number;
	fromY?: number;
	hook?: number;
	impact?: number;
};
export type Fx = {
	a: Point;
	b: Point;
	k: number;
	life: number;
	tiers?: number[];
	lane?: number;
};
export type Event = Point & { kind: string; k: number; life: number };
export const ready = (t: Tower) => !t.left || t.path >= 0;
export const hidden = (e: Enemy) =>
	(e.clear || e.cloak > 0) && !e.scan && !e.identified;
export const visible = (t: Tower, e: Enemy) =>
	t.k === 5 || t.k === 13 || !hidden(e) || (t.k < 12 && t.tiers[0] >= 2);
function event(g: Game, e: Enemy, kind: string) {
	if (g.events.length < 90)
		g.events.push({ x: e.x, y: e.y, k: e.k, life: 11, kind });
}
export function credit(g: Game, t: Tower, n: number) {
	if ((t.k < 12 || t.k >= 17) && n > 0 && !g.sandbox) {
		g.work[t.k] += n;
		t.xp += n;
	}
}
function layer(e: Enemy, k: number, w: number) {
	e.k = k;
	e.max = e.hp = hull[k] * e.scale;
	e.v = speeds[k] * 6 * scaling(w)[1];
	e.phase = 0;
	e.warning = 0;
}
function phase(g: Game, e: Enemy) {
	e.phase++;
	e.warning = 36;
	event(g, e, "phase");
	if (e.k === 11) e.armor = e.full * 0.33;
	else if (e.k === 12) e.cloak = 150;
	else
		for (let j = 0; j < 3; j++)
			g.spawn(e.k === 13 ? 9 : 4, Math.max(0, e.d - j * 3));
}
export function linked(g: Game, t: Tower) {
	let best: Tower | undefined;
	for (const r of g.towers)
		if (
			r.k === 9 &&
			ready(r) &&
			r !== t &&
			dist(r, t) <= range(r) &&
			(!best || r.spent > best.spent)
		)
			best = r;
	return best;
}
export function hit(g: Game, t: Tower, e: Enemy, power: number, extra = true) {
	if (e.dead) return;
	const [, b, c] = t.tiers;
	const sensor = e.scanner && g.towers.find((q) => q.id === e.scanner);
	const analysis = e.scan || e.identified ? (e.analysis ?? 0) : 0;
	const h = g.champion;
	const lv = h?.k === 13 ? heroLevel(h) : 0;
	const orig = power;
	if (t.k === 0 && ((e.virus ?? 0) > 50 || e.coat)) power *= 1.3;
	if (t.k === 1) {
		if (lv) corrupt(g, e, 3);
		if (e.dye === 9 && e.burn) {
			e.dye = 0;
			power *= 2.5;
		}
		for (const z of g.zones)
			if (!z.mine && dist(z, e) < 3) z.life = Math.max(84, z.life);
	}
	if (t.k === 0 && e.coat) {
		const spill = g.enemies.find((q) => q !== e && !q.dead && dist(e, q) < 2);
		if (spill) {
			spill.coat = 1;
			spill.burn = 45;
			spill.burner = e.burner;
		}
	}
	if (e.glue) power *= 1.25;
	if (e.resonate) power *= 1.25;
	if (e.hold) {
		const claw = g.towers.find((q) => q.id === e.hook);
		power *= claw?.tiers[1] === 5 ? 1.5 : claw?.tiers[1] === 4 ? 1.25 : 1;
	}
	if (e.scan || e.identified)
		power *= e.optic === 5 ? 1.35 : e.optic === 4 ? 1.2 : 1;
	if (g.towers.some((q) => q.k === 5 && q.tiers[0] === 5 && q.active))
		power *= e.k >= 10 ? 1.3 : 1.75;
	if (
		analysis >= 3 &&
		((e.crit && e.k < 10) ||
			(g.tick * 73 + e.id * 37 + t.id * 17) % 100 <
				(e.weak ? 50 : analysis >= 4 ? 25 : 15))
	) {
		power *= e.k >= 10 ? 1.5 : analysis === 5 ? 3 : 2;
		if (sensor && sensor.tiers[1] === 5) {
			if (sensor.tiers[0] >= 2) e.identified = true;
			if (sensor.tiers[2] >= 2) t.boost = 45;
		}
	}
	if (sensor && power > orig) {
		credit(g, sensor, Math.min(e.hp + e.armor, power - orig));
		if (sensor.counts)
			sensor.counts[2] += Math.min(e.hp + e.armor, power - orig);
	}
	if (lv >= 19 && e.k >= 10) power *= 1.15;
	if (lv && h?.active && e.k >= 10) power *= 1.4;
	e.repair = 0;
	if (t.k === 8 && e.armor) e.heat = Math.min(10, e.heat + 2 + c);
	if (t.k === 1 && e.armor) e.heat = Math.min(10, e.heat + 1 + c);
	if (t.k === 2 && c >= 2) e.corrosion = Math.max(e.corrosion, c);
	if (e.armor > 0) {
		const hub = linked(g, t);
		const support = buff(g, t).plate;
		const mult =
			(analysis === 5 ? 3 : analysis ? 1.3 : 1) *
			(support >= 4 || (support >= 2 && e.full <= 15 * e.scale) ? 2 : 1) *
			((t.k === 17 && t.tiers[0] >= 2) ||
			(t.k >= 18 && c >= 2) ||
			(t.k === 19 && e.dye === 6)
				? 3
				: 1) *
			(hub ? 2 + hub.tiers[2] * 0.5 : 1) *
			(t.k === 12
				? 3
				: t.k === 0
					? c >= 3
						? 3
						: 0.5
					: t.k === 1 || t.k === 8
						? 1 + e.heat * 0.17
						: 0.7) *
			(1 + e.corrosion * 0.32) *
			(e.slow ? 1.6 : 1);
		const loss = Math.min(e.armor, power * mult);
		const plates = Math.ceil((5 * e.armor) / e.full);
		e.armor -= loss;
		power = Math.max(0, power - loss / mult);
		credit(g, t, loss);
		t.damage += loss;
		if (Math.ceil((5 * e.armor) / e.full) < plates) event(g, e, "metal");
		if (e.armor <= 0 && t.k === 0 && c === 5 && extra)
			for (const q of [...g.enemies])
				if (q !== e && dist(q, e) < 6) hit(g, t, q, 36, false);
	}
	power *= (e.mark ? 1.5 : 1) * (e.corrosion === 5 && t.k === 0 ? 1.8 : 1);
	while (power > 1e-6 && !e.dead) {
		const threshold =
			e.k >= 10 && e.phase < 3 ? e.max * (3 - e.phase) * 0.25 : 0;
		const dmg = Math.min(Math.max(0, e.hp - threshold), power);
		e.hp -= dmg;
		power -= dmg;
		t.damage += dmg;
		if (e.k === e.floor && e.hp < e.low) {
			credit(g, t, e.low - e.hp);
			e.low = e.hp;
		}
		if (threshold && e.hp <= threshold + 1e-6) {
			phase(g, e);
			if (e.armor > 0 && power > 0) {
				hit(g, t, e, power / (e.mark ? 1.5 : 1), false);
				break;
			}
			continue;
		}
		if (e.hp > 0) break;
		const k = e.k,
			children = contents[k],
			fresh = k === e.floor;
		event(
			g,
			e,
			k >= 10
				? "bossDown"
				: children.length > 1
					? "split"
					: e.clear
						? "glass"
						: "peel",
		);
		if (fresh) {
			t.kills++;
			const reward =
				Math.min(1, 18 / Math.max(18, g.wave - 42)) * (g.wave > 80 ? 0.55 : 1);
			g.pay((k >= 10 ? 100 : k === 9 ? 4 : 1) * reward);
			for (const r of g.towers)
				if (r.k === 3 && r.tiers[0] === 5 && dist(r, e) <= range(r)) {
					const bin = g.drop(r, 0);
					if (bin.scrap < 60 && ++bin.scrap % 10 === 0) {
						g.drop(r, 1);
					}
				}
		}
		if (!children.length) {
			e.dead = true;
			if (lv >= 18 && e.virus)
				for (const q of g.enemies) if (dist(e, q) < 5) corrupt(g, q, 15);
			break;
		}
		if (fresh)
			for (let j = 1; j < children.length; j++) {
				const child = g.spawn(
					children[j] + (e.clear ? 100 : 0) + (e.heal ? 200 : 0),
					Math.max(0, e.d - j * 3),
				);
				if (e.tow !== undefined) child.tow = 0;
				if (e.coat) {
					child.coat = Math.floor(e.coat / 2);
					child.burn = e.burn;
					child.burner = e.burner;
				}
				child.scan = e.scan;
				child.identified = e.identified;
			}
		if (e.coat) e.coat = Math.ceil(e.coat * 0.75);
		layer(e, children[0], g.wave);
		if (k >= 10) {
			e.top = e.k;
			e.armor = e.full = ([0, 500, 2500, 10000][e.k - 10] || 0) * e.scale;
			e.cloak = 0;
			e.heat = e.corrosion = 0;
		}
		if (fresh) {
			e.floor = e.k;
			e.low = e.hp;
		}
		if (e.armor > 0 && power > 0) {
			hit(g, t, e, power, false);
			break;
		}
	}
	if (e.dead && e.freeze && g.towers.some((z) => z.k === 2 && z.tiers[1] === 5))
		for (const q of g.enemies) if (!q.dead && dist(q, e) < 6) q.freeze = 24;
	if (b === 5 && t.k === 0 && e.dead) t.cool = 1;
}
export function activate(g: Game, t: Tower) {
	if (!g.running || g.paused || t.cd || !ready(t)) return;
	if (t.k === 2 && t.tiers[0] === 5) {
		for (const e of g.enemies) e.freeze = e.k >= 10 ? 20 : 110;
	} else if (t.k === 3 && t.tiers[1] === 5) {
		t.active = 240;
		if (t.focus < 2) {
			t.focus = Math.max(0, t.focus) + 1;
			g.earn(2000);
			if (!g.sandbox) g.work[3] += 2000;
		}
	} else return;
	t.cd = t.k === 3 ? 1800 : 750;
}
function attack(g: Game, t: Tower) {
	if (!ready(t) || t.k === 17) return;
	if ([5, 10, 18, 19].includes(t.k)) {
		operate(g, t);
		return;
	}
	const aura = buff(g, t);
	if (t.cd) t.cd = Math.max(0, t.cd - aura.cdr);
	if (t.active) t.active--;
	if (t.boost) t.boost--;
	t.cool -=
		(t.k === 0 && t.tiers[1] === 5 && t.active ? 2 : 1) *
		(t.boost ? 1.2 : 1) *
		aura.speed *
		(g.champion?.k === 13 && g.champion.active ? 1.35 : 1);
	if (t.cool > 0) return;
	const [a, b, c] = t.tiers,
		s = spec(t);
	if (t.k === 7) {
		if (t.focus >= 4 + b + Math.min(4, Math.floor(t.chain / 6))) return;
		t.focus = Math.max(0, t.focus) + 1;
		const amount =
			s.income +
			(a === 5
				? Math.min(
						8,
						g.towers.filter((q) => q !== t && ready(q) && dist(q, t) <= s.range)
							.length,
					) * 3
				: 0);
		g.pay(amount);
		g.onMachine?.(7, t.tiers);
		credit(g, t, amount);
		t.cool = s.period;
		return;
	}
	if (t.k === 3 || t.k === 9) return;
	const hub = linked(g, t);
	const targets = g.enemies.filter(
		(e) =>
			!e.dead &&
			!e.hacked &&
			(hub || aura.detect || visible(t, e)) &&
			dist(t, e) <= s.range * aura.range,
	);
	if (!targets.length) {
		t.chain = 0;
		return;
	}
	const score = (e: Enemy) =>
		[
			e.d,
			-e.d,
			e.hp + e.armor,
			-e.hp - e.armor,
			-dist(e, t),
			e.v,
			e.armor,
			Number(e.k >= 10),
			t.mode === 8 ? targets.filter((f) => dist(e, f) < 5).length : 0,
		][t.mode];
	targets.sort((u, v) => score(v) - score(u) || v.d - u.d || u.id - v.id);
	const first = targets[0];
	if (t.k === 11 && b !== 5)
		for (let j = targets.length - 1; j > 0; j--)
			if (dist(targets[j], first) > 6 + a) targets.splice(j, 1);
	t.aim = Math.atan2(first.y - t.y, first.x - t.x);
	t.chain = t.focus === first.id || t.k === 0 ? t.chain + 1 : 1;
	t.focus = first.id;
	const helper = g.towers
		.filter(
			(r) =>
				r.k === 3 &&
				ready(r) &&
				dist(r, t) <= range(r) &&
				(r.tiers[1] || r.active),
		)
		.sort((x, y) => y.active - x.active || y.tiers[1] - x.tiers[1])[0];
	const boost = helper ? (helper.active ? 2 : 1 + helper.tiers[1] * 0.06) : 1;
	t.cool = Math.max(
		1,
		Math.round(s.period / (1 + (hub?.tiers[1] ?? 0) * 0.09)),
	);
	g.onMachine?.(t.k, t.tiers);
	if (hub) g.onMachine?.(9, hub.tiers);
	let power =
		(t.k === 12 && t.active ? 3 : 1) *
		s.damage *
		boost *
		(hub?.tiers[2] === 5 ? 1.6 : 1);
	if (hub?.tiers[1] === 5 && ++hub.chain % 5 === 0) power *= 2;
	if (t.k === 1 && a >= 3) {
		if (a === 5) power *= t.active ? 13 : 1 + Math.min(12, t.chain * 0.4);
		else power *= 1 + Math.min(a === 4 ? 0.4 : 0.2, (t.chain - 1) * 0.05);
	}
	for (const [lane, e] of targets
		.slice(
			0,
			(t.k === 11 && b === 5 ? targets.length : s.pierce) +
				aura.pierce +
				(t.k === 10 && b === 5 ? 4 : 0) +
				(b === 5 && t.k === 1 ? (t.active ? 12 : 4) : 0) +
				(t.k === 0 && b >= 3 && t.chain >= (b === 3 ? 5 : 3) ? (b === 5 ? 2 : 1) : 0),
		)
		.entries()) {
		if (e.dead) continue;
		g.fx.push({
			a: { x: t.x, y: t.y },
			b: { x: e.x, y: e.y },
			k: t.k,
			life: 6,
			tiers: [a, b, c],
			lane,
		});
		if (hub) {
			credit(g, hub, 0.35);
			if (hub.tiers[0] === 5) e.identified = true;
		}
		if (t.k === 11) {
			const combo = e.slow || e.mark || e.freeze;
			hit(g, t, e, power * (combo ? (c === 5 ? 4 : 2) : 1));
			if (a === 5) e.mark = Math.max(e.mark, 90);
			continue;
		}
		if (t.k === 13) {
			e.scan = 90;
			corrupt(g, e, heroLevel(t) >= 13 ? 48 : 28);
			if (heroLevel(t) >= 8)
				for (const q of g.enemies)
					if (q !== e && dist(e, q) < 4) corrupt(g, q, 10);
			if (e.hacked) continue;
		}
		if (t.k === 14) e.slow = 70;
		if (t.k === 8) {
			if (a === 5) e.mark = 120;
			if (b === 5) e.slow = 65;
			if (c === 5 && e.armor) e.corrosion = 5;
		}
		if (hidden(e) && !e.scanPaid) {
			credit(g, t, 3);
			event(g, e, "scan");
			e.scanPaid = true;
		}
		if (t.k === 4) {
			e.slow = 55 + 12 * a;
			if (a === 5) e.freeze = Math.max(e.freeze, 14);
			if (b === 5 && t.chain % 2 === 0) e.freeze = 28;
			if (c === 5) e.mark = 95;
		}
		if (t.k === 6) {
			e.corrosion = Math.max(e.corrosion, 1 + c);
			if (a === 5) e.mark = 100;
			if (b === 5) e.slow = 80;
			if (c === 5 && e.armor) {
				t.damage += e.armor;
				credit(g, t, e.armor);
				e.armor = 0;
				event(g, e, "metal");
			}
		}
		let impact = power;
		if (t.k === 0) {
			if (a === 5) e.mark = Math.max(e.mark, 100);
			else if (!lane && a >= 3 && t.chain % (a === 3 ? 5 : 3) === 0)
				e.mark = Math.max(e.mark, a === 3 ? 30 : 45);
			if (c >= 4 && !e.armor && e.k < 10) e.slow = Math.max(e.slow, 8);
			if (c === 5 && t.active && e.armor) impact *= 2;
		}
		if (t.k === 1) {
			if (lane && b >= 3) impact *= b === 3 ? 1.1 : 1.2;
			if (c >= 3 && e.armor && e.heat >= 10) impact *= c === 3 ? 1.2 : 1.4;
		}
		if (t.k === 1 && c === 5)
			g.trails.push({ x: e.x, y: e.y, life: 90, id: t.id });
		if (t.k === 2) {
			if (!e.slowPaid) {
				credit(g, t, 2);
				e.slowPaid = true;
			}
			e.slow = 30 + a * 10;
			if (b >= 3 && t.chain % 3 === 0) e.freeze = 16;
			if (c === 5 && e.armor) {
				credit(g, t, e.armor);
				t.damage += e.armor;
				e.armor = 0;
				event(g, e, "metal");
			}
		}
		const old = g.work[t.k];
		hit(g, t, e, impact);
		if (helper && t.k < 12)
			credit(g, helper, (g.work[t.k] - old) * (1 - 1 / boost));
	}
}
export function combat(g: Game) {
	g.fx = g.fx.filter((f) => --f.life > 0);
	g.events = g.events.filter((f) => --f.life > 0);
	g.trails = g.trails.filter((f) => --f.life > 0);
	updateSystems(g);
	const reverse = g.champion?.k === 13 && g.champion.rewind;
	for (const e of g.enemies) {
		if (e.dead) continue;
		if (e.tow) {
			if (e.hold) {
				e.hold--;
				const claw = g.towers.find((q) => q.id === e.hook);
				if (claw) {
					credit(g, claw, 0.05);
					if (claw.tiers[0] >= 2 && g.tick % 15 === 0) hit(g, claw, e, 4);
					if (claw.tiers[1] === 5) e.identified = true;
				}
				continue;
			}
			const goal = at(e.d, g.map),
				f = --e.tow / 15;
			e.x = goal.x + ((e.fromX ?? goal.x) - goal.x) * f;
			e.y = goal.y + ((e.fromY ?? goal.y) - goal.y) * f;
			const crane = g.towers.find((q) => q.id === e.hook);
			if (crane && crane.tiers[0] >= 4 && e.tow % 4 === 0)
				for (const q of [...g.enemies])
					if (q !== e && dist(e, q) < 3) {
						q.corrosion = 4;
						hit(g, crane, q, 8);
					}
			if (!e.tow) {
				event(g, e, "metal");
				const source = g.towers.find((t) => t.id === e.hook);
				if (source) {
					e.slow = Math.max(e.slow, 75);
					land(g, source, e);
				}
			}
			continue;
		}
		if (e.cloak) e.cloak--;
		if (e.scan) e.scan--;
		if (e.warning) e.warning--;
		if (e.clear || e.cloak) {
			const sensor = g.towers
				.filter(
					(t) =>
						t.k === 3 && ready(t) && t.tiers[1] >= 1 && dist(t, e) <= range(t),
				)
				.sort((x, y) => y.tiers[1] - x.tiers[1])[0];
			if (sensor) {
				if (!e.scan && !e.identified) event(g, e, "scan");
				e.scan = 90;
				if (sensor.tiers[1] >= 4) e.identified = true;
				if (!e.scanPaid) {
					credit(g, sensor, 4);
					e.scanPaid = true;
				}
			}
		}
		if (
			!g.towers.some((t) => t.k === 5 && t.active && t.tiers[0] === 5) &&
			e.heal &&
			e.k < e.top &&
			!e.freeze &&
			!e.slow
		) {
			e.repair++;
			const delay = 75 + e.corrosion * 12;
			if (e.repair === delay) event(g, e, "repair");
			if (e.repair >= delay + 45) {
				layer(e, e.k === 4 && e.top === 6 ? 6 : e.k + 1, g.wave);
				e.repair = delay;
				event(g, e, "repair");
			}
		}
		if (e.mark) e.mark--;
		if (e.blocked) e.blocked = false;
		else if (e.freeze) e.freeze--;
		else
			e.d +=
				(e.v / 30) *
				(e.hacked ? -1 : reverse ? (e.k >= 10 ? 0.4 : -0.75) : 1) *
				(e.drag ? 0.5 : 1) *
				(e.sonar ? 0.8 : 1) *
				(e.squeeze ? 0.75 : 1) *
				((e.virus ?? 0) >= 50 ? 0.8 : 1) *
				((e.coat ?? 0) >= 3 ? 0.85 : 1) *
				(g.chill && Math.hypot(e.x - 32, e.y - 35) < 11 ? 0.45 : 1) *
				(e.slow ? 0.7 : 1) *
				(e.warning ? 0.45 : 1 + e.phase * 0.15);
		e.d = Math.max(0, e.d);
		if (e.slow) e.slow--;
		Object.assign(e, at(e.d, g.map));
		if (e.d >= (maps[g.map].route.length - 1) / 4) {
			e.dead = true;
			g.lives = Math.max(
				0,
				g.lives - (e.k >= 10 ? 200 : Math.max(1, Math.ceil(e.hp) + e.k)),
			);
		}
	}
	for (const t of g.towers) attack(g, t);
	if (g.tick % 6 === 0)
		for (const r of g.trails) {
			const t = g.towers.find((z) => z.id === r.id);
			if (t)
				for (const e of g.enemies)
					if ((visible(t, e) || linked(g, t)) && dist(r, e) < (t.active ? 6 : 3))
						hit(g, t, e, t.active ? 6 : 3);
		}
	g.enemies = g.enemies.filter((e) => !e.dead);
}
