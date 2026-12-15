import type { Game } from "./sim";
import { heroLevel, range, spec, type Tower } from "./towers";
import { at, dist, maps, terrain, type Point } from "./map";
import { credit, hidden, hit, ready, type Enemy } from "./combat";
import { closest, move, runFarms, spawnBot } from "./fleet";
export type Zone = Point & {
	owner: number;
	life: number;
	power: number;
	mine: boolean;
};
export type Missile = Point & {
	owner: number;
	target: number;
	life: number;
	power: number;
};
export const priority = (e: Enemy, t: Point, m: number) =>
	[
		e.d,
		-e.d,
		e.hp + e.armor,
		-e.hp - e.armor,
		-dist(e, t),
		e.v,
		e.armor,
		Number(e.k >= 10),
		e.d,
	][m];
export function shot(g: Game, t: Tower, e: Point, from: Point = t) {
	if (g.fx.length < 150)
		g.fx.push({
			a: { x: from.x, y: from.y },
			b: { x: e.x, y: e.y },
			k: t.k,
			life: 6,
			tiers: t.tiers.slice(),
			lane: t.variant,
		});
}
export function buff(g: Game, t: Point) {
	let speed = 1,
		reach = 1,
		detect = false,
		over = false,
		pierce = 0,
		cdr = 1,
		plate = 0;
	for (const s of g.towers)
		if (s.k === 5 && ready(s)) {
			const [a, b, c] = s.tiers;
			const near = dist(s, t) <= range(s);
			if (
				!near &&
				!(
					c === 5 &&
					g.towers.some(
						(r) =>
							r.k === 5 &&
							r !== s &&
							dist(r, s) < (a >= 2 ? 42 : 32) &&
							dist(r, t) <= range(r),
					)
				)
			)
				continue;
			const f = near ? 1 : 0.6;
			speed = Math.max(speed, 1 + [0, 0, 0.15, 0.2, 0.25, 0.4][c] * f);
			reach = Math.max(reach, 1 + [0, 0.1, 0.1, 0.1, 0.15, 0.25][c] * f);
			if (c >= 3) detect = true;
			if (c >= 4) cdr = Math.max(cdr, c === 5 ? 1.25 : 1.11);
			if (c === 5) {
				pierce = 1;
				if (s.active) over = true;
			}
			plate = Math.max(plate, b);
			if (a === 5 && c === 2) speed = Math.max(1.25, speed);
		}
	return {
		speed: over ? speed * 2 : speed,
		range: reach,
		detect,
		over,
		pierce,
		cdr,
		plate,
	};
}
export function corrupt(g: Game, e: Enemy, n: number) {
	const h = g.champion;
	if (h?.k !== 13 || e.hacked || e.dead) return;
	const lv = heroLevel(h);
	if (e.armor && lv < 7 && e.k < 10) return;
	e.virus = Math.min(100, (e.virus ?? 0) + n * (e.k >= 10 ? 0.35 : 1));
	if (e.virus >= 25) e.identified = true;
	if (
		e.virus === 100 &&
		lv >= 5 &&
		e.k <= (lv >= 15 ? 10 : lv >= 13 ? 9 : 5) &&
		!e.converted
	) {
		e.hacked = e.k === 10 ? 50 : lv >= 9 ? 135 : 90;
		e.converted = true;
		h.hits = (h.hits ?? 0) + 1;
	}
}
export function cast(g: Game, t: Tower, p = t.tiers.indexOf(5)) {
	if (!g.running || g.paused || !ready(t) || p < 0 || p > 2 || g.status)
		return false;
	const es = g.enemies.filter((e) => !e.dead);
	if (t.k === 13) {
		const lv = heroLevel(t);
		t.timers ??= [0, 0, 0];
		if (t.timers[p] || lv < [3, 10, 20][p]) return false;
		t.timers[p] = Math.round([1050, 1950, 3600][p] * (lv >= 19 ? 0.8 : 1));
		if (!p) {
			t.cd = t.timers[0];
			for (const e of es)
				if (dist(e, t) <= range(t)) {
					e.freeze = e.k >= 10 ? 15 : 90;
					corrupt(g, e, 35);
				}
		}
		if (p === 1) t.rewind = 180;
		if (p === 2) {
			t.active = 360;
			for (const e of es) {
				e.identified = true;
				e.repair = 0;
				corrupt(g, e, e.k >= 6 ? 75 : 100);
			}
		}
	} else {
		if (t.cd || t.tiers[p] !== 5) return false;
		const cds: Record<number, number[]> = {
			0: [45, 50, 60],
			1: [60, 55, 65],
			3: [60, 60, 75],
			5: [75, 60, 90],
			10: [50, 60, 75],
			17: [45, 60, 55],
			18: [65, 60, 80],
			19: [75, 70, 90],
		};
		if (!cds[t.k]) return false;
		if (t.k === 3) {
			if (p === 1) return false; // Material Lab uses activate().
			const units = p === 0
				? Math.min(10, es.filter(e => !e.hacked && dist(e, t) <= range(t)).length)
				: 2 * Math.min(6, g.towers.filter(q => q !== t && ready(q) && dist(q, t) <= range(t)).length);
			if (!units) return false;
			g.drop(t, units);
		}
		if (t.k === 0 && !p) {
			const nearby = es.filter(e => !e.hacked && dist(e, t) <= range(t));
			if (!nearby.length) return false;
			for (const e of nearby) {
				e.mark = Math.max(e.mark, 240);
				e.scan = Math.max(e.scan, 240);
			}
		}
		if (t.k === 0 || t.k === 1)
			t.active = (t.k === 0 ? [8, 6, 8] : [5, 7, 6])[p] * 30;
		t.cd = cds[t.k][p] * 30;
		if (t.k === 5) {
			t.active = [360, 240, 450][p];
			if (p === 1)
				for (const e of es)
					if (dist(e, t) <= range(t)) {
						const loss = e.armor * (e.k >= 10 ? 0.25 : 1);
						e.armor -= loss;
						credit(g, t, loss);
						e.crit = 240;
					}
		}
		if (t.k === 10) {
			if (p < 2) {
				t.active = p ? 300 : 180;
				t.cool = 0;
				t.volley = 8;
				if (p) for (const e of es) if (e.k >= 10) e.slow = 120;
			} else {
				const e = es
					.filter(
						(e) =>
							e.k <= 11 &&
							!e.tow &&
							!e.immunity &&
							dist(e, t) <= range(t) &&
							(!hidden(e) || t.tiers[1] || buff(g, t).detect),
					)
					.sort((a, b) => b.k - a.k)[0];
				if (e) grab(g, t, e, true);
				for (const q of es) if (q.k >= 12) q.slow = 180;
			}
		}
		if (t.k === 17) {
			if (!p)
				for (const e of es)
					if (dist(e, maps[g.map].route[t.landing ?? 0] ?? t) < 16) {
						e.freeze = e.k >= 10 ? 18 : 90;
						hit(g, t, e, 350);
					}
			if (p === 1) t.active = 360;
			if (p === 2) for (let j = 0; j < 12; j++) spawnBot(t, true);
		}
		if (t.k === 18) {
			if (!p)
				for (const e of es) {
					e.scan = 600;
					if (e.k >= 10) e.drag = 90;
					else {
						e.freeze = 120;
						e.armor *= 0.5;
					}
				}
			if (p === 1) t.volley = 48;
			if (p === 2) t.active = 360;
		}
		if (t.k === 19) {
			if (p === 2) t.charge = 90;
			else t.active = p ? 360 : 300;
		}
	}
	g.onMachine?.(t.k, t.tiers);
	return true;
}
export function grab(g: Game, t: Tower, e: Enemy, force = false) {
	const [a, b, c] = t.tiers;
	const limit = force ? (e.k === 11 ? 30 : 50) : [15, 22, 30, 500, 500, 500][c];
	let d = Math.max(0, e.d - limit);
	if (!force) {
		if (t.landing !== undefined) d = Math.max(d, t.landing / 4);
		else {
			const belt = maps[g.map].route;
			let i = Math.ceil(d * 4);
			while (
				i < e.d * 4 &&
				belt[i] &&
				dist(t, belt[i]) > range(t) * buff(g, t).range
			)
				i++;
			d = i / 4;
		}
	}
	if (d >= e.d - 0.3) return;
	e.fromX = e.x;
	e.fromY = e.y;
	e.hook = t.id;
	e.tow = 15;
	e.hold =
		b >= 3
			? (b - 2) * 60 +
				g.enemies.filter((q) => q.tow && q.hook === t.id).length * 4
			: 0;
	e.impact =
		(a >= 3 ? 8 * (e.k + 1) : a ? 4 : 2) *
		(a === 5 ? 6 : a === 4 ? 2 : 1) *
		(c >= 2 && a >= 3 ? 1.5 : 1);
	e.d -= (e.d - d) / (1 + (e.grabs ?? 0) * 0.5);
	e.grabs = (e.grabs ?? 0) + 1;
	e.immunity = e.k >= 10 ? 450 : 90;
	t.counts ??= [0, 0, 0];
	t.counts[0]++;
	t.counts[1] += dist(e, at(e.d, g.map));
	if (e.k >= 10) t.counts[2]++;
	credit(g, t, 3);
	shot(g, t, e);
}
export function land(g: Game, t: Tower, e: Enemy) {
	const a = t.tiers[0],
		amount = e.impact ?? 2;
	const group = [...g.enemies].filter(
		(q) => q !== e && dist(q, e) < (a === 5 ? 10 : 5),
	);
	if (t.tiers[2] === 5 && a >= 2 && e.k >= 10)
		for (const q of group) {
			q.armor *= 0.4;
			hit(g, t, q, 80);
		}
	if (a >= 2 || e.coat || e.hacked)
		for (const q of group) {
			if (e.coat) {
				q.coat = 1;
				q.burn = 60;
				q.burner = e.burner;
			}
			if (e.hacked) corrupt(g, q, 35);
			if (a >= 2) hit(g, t, q, amount * 0.6);
		}
	hit(g, t, e, amount);
	if (a === 5 && group.some((q) => q.dead))
		for (const q of group) hit(g, t, q, amount * 0.25);
}
export function poolIndex(g: Game, p: Point) {
	return maps[g.map].pools.findIndex((pool) =>
		pool.edges.every(({ q, dx, dy }) => dx * (p.y - q.y) >= dy * (p.x - q.x)),
	);
}
export function feed(g: Game, t: Tower) {
	return maps[g.map].pools.findIndex((pool) =>
		pool.rim.some((p) => dist(t, p) <= 12),
	);
}
function deposit(g: Game, t: Tower, p: Point, power: number, mine = false) {
	const old = g.zones.find(
		(z) => z.owner === t.id && z.mine === mine && dist(z, p) < 2.4,
	);
	if (old) {
		old.life = mine ? 600 : 105;
		old.power = Math.max(old.power, power);
		return;
	}
	if (g.zones.length < 180)
		g.zones.push({
			owner: t.id,
			x: p.x,
			y: p.y,
			life: mine ? 600 : 105,
			power,
			mine,
		});
}
export function material(t: Tower, e: Enemy) {
	const b = t.tiers[1];
	if (b < 3) return 0;
	if (b === 5 && t.active) return 10;
	const v = t.material ?? (b === 5 ? 9 : 0);
	return v === 9 ? (e.armor ? 6 : e.k >= 9 ? 8 : 7) : v;
}
export const compounds = [
	"PLA",
	"TPU",
	"PETG",
	"PLA + TPU",
	"PLA + PETG",
	"TPU + PETG",
	"Carbon fibre",
	"Conductive",
	"Magnetic",
	"Reactive",
	"All",
];
export const dye = [
	"ff672b",
	"99ed45",
	"56a8ff",
	"ffda46",
	"da75ff",
	"2ef7da",
	"8794a5",
	"6defff",
	"ff579f",
	"fff4ae",
	"f2acff",
];
function coat(g: Game, t: Tower, e: Enemy, power: number) {
	const [a, b, c] = t.tiers,
		m = material(t, e),
		hot = a >= 4;
	if (t.tiers[1] >= 3 && a >= 2) power *= 1.1;
	const time = Math.round(
		((a ? 120 : 90) + (b >= 2 ? 45 : 0)) *
			(t.feed && feed(g, t) >= 0 ? 1.2 : 1),
	);
	e.burn = time;
	e.burner = t.id;
	e.coat = Math.min(hot ? 5 : 3, (e.coat ?? 0) + (a === 5 && t.active ? 5 : 1));
	e.dye = m;
	if ([1, 3, 5, 10].includes(m)) e.slow = time;
	if ([2, 4, 5, 10].includes(m)) e.glue = time;
	if (m === 6 || m === 10 || a >= 4 || c >= 4) e.corrosion = 4;
	if ((m === 1 || m === 3 || m === 5) && e.k < 10) {
		const other = g.enemies.find((q) => q !== e && dist(q, e) < 5 && !q.dead);
		if (other) other.slow = Math.max(other.slow, 45);
	}
	if (m >= 7 && m !== 9)
		for (const q of g.enemies
			.filter((q) => q !== e && !q.dead && dist(e, q) < 7)
			.slice(0, 4)) {
			if (m !== 8) {
				hit(g, t, q, power * 0.6);
				if (e.virus) corrupt(g, q, 12);
			}
			if (m !== 7) q.d += (e.d - q.d) * 0.15;
		}
	if (e.coat >= 5 || (m === 9 && e.heat)) {
		t.hits = (t.hits ?? 0) + 1;
		e.coat = 0;
		for (const q of [...g.enemies])
			if (dist(q, e) < 5) {
				hit(g, t, q, power * 1.5);
				if (q !== e) {
					q.coat = Math.min(3, (q.coat ?? 0) + 1);
					q.burn = time;
					q.burner = t.id;
				}
			}
	}
	if (c >= 3 && e.k < 6) e.d = Math.max(0, e.d - 1.2);
	t.comboShots = (t.comboShots ?? 0) + 1;
	hit(g, t, e, power * (c >= 4 && e.k >= 10 ? 3 : 1));
}
export function fireLine(
	g: Game,
	t: Tower,
	angle: number,
	length: number,
	power: number,
	width: number,
) {
	const dx = Math.cos(angle),
		dy = Math.sin(angle);
	for (const e of [...g.enemies]) {
		const x = e.x - t.x,
			y = e.y - t.y,
			d = x * dx + y * dy;
		if (
			d > 0 &&
			d <= length &&
			Math.abs(dx * y - dy * x) < width &&
			!e.dead &&
			(!hidden(e) || t.tiers[0] >= 2 || buff(g, t).detect)
		) {
			coat(g, t, e, power);
			if (t.tiers[0] >= 3) deposit(g, t, e, Math.min(40, power * 0.16));
		}
	}
	shot(g, t, { x: t.x + dx * length, y: t.y + dy * length });
}
function launch(g: Game, t: Tower, e: Enemy, power: number) {
	g.missiles.push({
		owner: t.id,
		target: e.id,
		x: t.x,
		y: t.y,
		power,
		life: 105,
	});
}
function submarine(g: Game, t: Tower, es: Enemy[], radius: number) {
	const [a, b, c] = t.tiers,
		idx = poolIndex(g, t),
		pool = maps[g.map].pools[idx];
	if (!pool) return;
	const wolf = g.towers.some(
		(q) => q.k === 18 && q.tiers[1] === 5 && poolIndex(g, q) === idx,
	);
	const sonar = t.dive || a === 5;
	const near = es.filter((e) => dist(e, t) <= radius);
	const relay = t.dive && g.towers.some((q) => q.k === 18 && q.tiers[0] === 5);
	if (sonar && g.tick % 30 === 1)
		for (const e of near) {
			if (g.champion?.k === 13) corrupt(g, e, 6);
			if (relay) {
				e.repair = 0;
				e.resonate = 45;
			}
			if (a === 5 && c === 2) e.armor = Math.max(0, e.armor - 8);

			e.scan = 120;
			credit(g, t, 0.5);
			if (a >= 3) e.sonar = 45;
			if (a >= 4) {
				e.corrosion = 3;
				e.repair = 0;
				hit(g, t, e, a === 5 ? 32 : 5);
			}
			if (a === 5) e.resonate = 45;
		}
	if (t.nav !== 2) {
		const route = t.patrol ?? [];
		const point =
				route[t.wp ?? 0] ??
				t.way ??
				pool.rim.reduce((q, r) =>
					dist(r, t.origin ?? pool) > dist(q, t.origin ?? pool) ? r : q,
				),
			start = t.origin ?? pool;
		const goal =
			t.nav === 1
				? es[0]
				: t.nav === 3
					? es.reduce<Enemy | undefined>(
							(best, e) => (!best || e.hp > best.hp ? e : best),
							undefined,
						)
					: !route.length && t.reverse
						? start
						: point;
		if (goal) {
			const p = { x: t.x, y: t.y };
			move(p, goal, t.dive ? 0.17 : 0.085);
			if (
				terrain(p, g.map, 18) ||
				poolIndex(g, p) !== idx ||
				g.towers.some((q) => q !== t && q.k === 18 && dist(q, p) < 4.9) ||
				dist(goal, p) < 0.25
			) {
				t.reverse = !t.reverse;
				if (route.length) t.wp = ((t.wp ?? 0) + 1) % route.length;
			} else Object.assign(t, p);
		}
	}
	if (t.volley && es.length) {
		launch(
			g,
			t,
			es.reduce((q, e) => (e.hp > q.hp ? e : q)),
			120,
		);
		t.volley--;
	}
	if (c === 5) {
		g.temperatures[idx] = Math.min(100, (g.temperatures[idx] ?? 0) + 0.3);
		if (g.tick % (t.active ? 5 : 30) === 0)
			for (const q of near.slice(0, 3)) {
				deposit(g, t, q, 30);
				hit(g, t, q, 140);
			}
	}
	if (t.dive && !(a === 5 && b === 2)) return;
	if (t.cool > 0) return;
	const stat = spec(t),
		targets = near.filter(
			(e) => a >= 2 || wolf || buff(g, t).detect || !hidden(e),
		);
	if (c >= 3 && t.cool <= 0) {
		const belt = maps[g.map].route,
			i = closest(g, t);
		const p = targets[0] ?? belt[i];
		deposit(g, t, p, stat.damage * 3, true);
		if (c === 5 && b === 2)
			deposit(g, t, belt[Math.max(0, i - 14)], stat.damage * 3, true);
		if (!targets.length) t.cool = stat.period;
	}
	if (!targets.length) return;
	t.aim = Math.atan2(targets[0].y - t.y, targets[0].x - t.x);
	t.cool = stat.period / (wolf ? 1.2 : 1);
	g.onMachine?.(18, t.tiers);
	for (let i = 0; i < stat.pierce; i++)
		launch(g, t, targets[i % targets.length], stat.damage);
}
function cannon(g: Game, t: Tower, es: Enemy[], radius: number) {
	const [a, b, c] = t.tiers,
		idx = t.feed ? feed(g, t) : -1;
	if (idx >= 0)
		g.temperatures[idx] = Math.min(100, (g.temperatures[idx] ?? 0) + 0.16);
	if (t.charge && !--t.charge) {
		const a = t.angle ?? t.aim,
			dx = Math.cos(a),
			dy = Math.sin(a);
		const d = Math.min(
			dx > 0 ? (120 - t.x) / dx : -t.x / dx,
			dy > 0 ? (74 - t.y) / dy : -t.y / dy,
		);
		fireLine(g, t, a, d, 2400, 3);
		const edge = { x: t.x + d * dx, y: t.y + d * dy };
		for (const e of es) if (dist(e, edge) < 8) hit(g, t, e, 800);
		g.events.push({ ...edge, k: 3, life: 11, kind: "metal" });
	}
	const target = es.find(
		(e) => dist(e, t) <= radius && (!hidden(e) || a >= 2 || buff(g, t).detect),
	);
	if (!target && !(a >= 3 && t.fixed !== undefined) && !(a === 5 && t.active)) {
		t.heat = Math.max(0, (t.heat ?? 0) - 2);
		return;
	}
	t.heat = Math.min(300, (t.heat ?? 0) + 1);
	if (t.cool > 0) return;
	const stat = spec(t),
		pressure = c >= 4 ? (t.pressure ?? 1) : 1;
	t.cool =
		(stat.period * [0.6, 1, 1.6][pressure]) /
		(idx >= 0 ? (c >= 4 ? 1.265 : 1.15) : 1);
	const temp = g.temperatures[idx] ?? 0;
	const power =
		stat.damage *
		[0.55, 1, 1.95][pressure] *
		(a === 5
			? t.active
				? 6
				: t.heat >= 300
					? 3
					: t.heat >= 180
						? 2
						: t.heat >= 90
							? 1.5
							: 1
			: 1) *
		(temp > 70 ? 1.25 : temp > 30 ? 1.1 : 1);
	t.aim =
		a === 5 && t.active
			? g.tick * 0.13
			: a >= 3 && t.fixed !== undefined
				? t.fixed
				: target
					? Math.atan2(target.y - t.y, target.x - t.x)
					: t.aim;
	t.variant = target ? material(t, target) : 0;
	g.onMachine?.(19, t.tiers);
	if (a >= 3 || c >= 3) {
		fireLine(g, t, t.aim, radius, power, a >= 4 ? 2.6 : 1.45);
		if (c === 5 && b === 2)
			fireLine(g, t, t.aim + 0.09, radius, power * 0.8, 1.6);
		if (target && t.fixed === undefined) {
			deposit(g, t, target, power * 0.18);
			if (c === 5) {
				t.chain = t.focus === target.id ? t.chain + 1 : 1;
				t.focus = target.id;
				if (t.chain % 3 === 0)
					hit(g, t, target, Math.min(target.max * 0.2, 1200));
			}
		}
	} else if (target) {
		shot(g, t, target);
		for (const e of es)
			if (dist(e, target) < (b >= 2 ? 4 : 2.5)) coat(g, t, e, power);
		deposit(g, t, target, power * 0.12);
	}
}
function scan(g: Game, t: Tower, es: Enemy[]) {
	const [a, b] = t.tiers;
	t.aim = g.tick * 0.10472;
	t.counts ??= [0, 0, 0];
	if (t.cool > 0 && a !== 5) return;
	for (const e of es) {
		if (a !== 5 && dist(e, t) > range(t)) continue;
		if (!e.scanned) {
			t.counts[0]++;
			if (hidden(e)) t.counts[1]++;
			credit(g, t, 2);
			e.scanned = true;
		}
		if (a === 5 && t.cool > 0 && e.optic === 5) continue;
		e.scan = Math.max(e.scan, a >= 2 ? 360 : 120);
		if (a >= 3) e.identified = true;
		e.optic = Math.max(e.optic ?? 0, a);
		e.analysis = Math.max(e.analysis ?? 0, b);
		if (!e.scanner || a >= 4 || b >= 3) e.scanner = t.id;
		if (b === 5 && es[0] === e) e.weak = a >= 2 ? 180 : 120;
		if (t.cool <= 0) shot(g, t, e);
	}
	if (t.cool <= 0) {
		t.cool = 60;
		if (es.length) g.onMachine?.(5, t.tiers);
	}
}
function hook(g: Game, t: Tower, es: Enemy[], radius: number) {
	const [a, b, c] = t.tiers;
	if (c === 5)
		for (const e of es) if (e.k >= 12 && dist(t, e) < radius) e.slow = 3;
	if (t.cool > 0 || (a === 5 && t.active && !t.volley)) return;
	const targets = es.filter(
		(e) =>
			!e.tow &&
			!e.immunity &&
			e.d > (t.landing ?? 0) / 4 + 1 &&
			dist(e, t) <= radius &&
			(!hidden(e) || b || buff(g, t).detect) &&
			e.k <= (c >= 3 ? Math.min(11, c + 6) : a >= 3 ? 9 : 6) &&
			(e.k >= 10 || c >= 2 || e.armor <= e.scale * (a ? 15 : 5)),
	);
	if (t.mode === 8 || (a === 5 && b === 2))
		targets.sort(
			(x, y) =>
				es.filter((q) => dist(q, y) < 5).length -
				es.filter((q) => dist(q, x) < 5).length,
		);
	const slots =
		spec(t).pierce +
		(c === 2 && b === 5 ? 2 : 0) +
		(b === 5 && t.active ? 8 : 0) -
		g.enemies.filter((e) => e.hook === t.id && e.tow).length;
	if (!targets.length || slots < 1) return;
	t.aim = Math.atan2(targets[0].y - t.y, targets[0].x - t.x);
	for (const e of targets.slice(0, slots)) grab(g, t, e);
	t.cool =
		a === 5 && t.active && t.volley
			? 22
			: spec(t).period * (c === 5 && b === 2 ? 0.8 : 1);
	if (t.volley) t.volley--;
	g.onMachine?.(10, t.tiers);
}
export function operate(g: Game, t: Tower) {
	const aura = buff(g, t);
	if (t.cd) t.cd = Math.max(0, t.cd - aura.cdr);
	if (t.active) t.active--;
	t.cool -= aura.speed * (g.champion?.k === 13 && g.champion.active ? 1.35 : 1);
	const es = g.enemies
		.filter((e) => !e.dead && !e.tow && (!e.hacked || t.k === 10))
		.sort((x, y) => priority(y, t, t.mode) - priority(x, t, t.mode));
	const r = range(t) * aura.range;
	if (t.k === 5)
		scan(
			g,
			t,
			es.sort((x, y) => y.hp + y.armor - x.hp - x.armor),
		);
	if (t.k === 10) hook(g, t, es, r);
	if (t.k === 18) submarine(g, t, es, r);
	if (t.k === 19) cannon(g, t, es, r);
}
export function updateSystems(g: Game) {
	runFarms(g);
	const h = g.champion,
		glitch = h?.k === 13 ? h : undefined,
		lv = glitch ? heroLevel(glitch) : 0;
	if (glitch) {
		if (glitch.rewind) glitch.rewind--;
		if (glitch.timers)
			glitch.timers = glitch.timers.map((x) => Math.max(0, x - 1));
	}
	g.temperatures = g.temperatures.map((n) => Math.max(0, n - 0.075));
	for (const e of g.enemies) {
		if (e.immunity) e.immunity--;
		if (e.grabs && e.grabs >= 4 && e.k < 10) e.immunity = 1;
		if (e.glue) e.glue--;
		if (e.squeeze) e.squeeze--;
		if (e.sonar) e.sonar--;
		if (e.resonate) e.resonate--;
		if (e.weak) e.weak--;
		if (e.drag) e.drag--;
		if (e.crit) e.crit--;
		if (e.burn) {
			const cannon = g.towers.find((t) => t.id === e.burner);
			if (cannon && g.tick % 30 === 0) {
				const before = cannon.damage;
				hit(
					g,
					cannon,
					e,
					(e.coat ?? 1) *
						(cannon.tiers[0] >= 2 ? 3 : 1) *
						(cannon.tiers[0] === 5 && cannon.active ? 2 : 1),
				);
				cannon.assist = (cannon.assist ?? 0) + cannon.damage - before;
			}
			if (!--e.burn) e.coat = 0;
		}
		if (glitch) {
			if (lv >= 17 && e.scan && g.tick % 15 === 0)
				corrupt(
					g,
					e,
					g.towers.some((t) => t.k === 5 && t.tiers[2] === 5) ? 12 : 5,
				);
			if (glitch.active) {
				e.identified = true;
				e.repair = 0;
				if (e.k < 6 && !e.converted) corrupt(g, e, 100);
			}
			if ((e.virus ?? 0) >= 75) e.repair = 0;
			if (e.hacked && !e.tow) {
				const q = g.enemies.find(
					(q) => !q.hacked && !q.dead && q !== e && dist(q, e) < 2.5,
				);
				if (q || !--e.hacked || e.d <= 0) {
					if (q) {
						hit(g, glitch, q, e.hp + e.armor);
						if (lv >= 12) corrupt(g, q, 25);
					}
					if (e.k < 10) {
						e.dead = true;
						glitch.kills++;
						g.pay(1);
					}
					e.hacked = 0;
				}
			}
		}
	}
	for (const z of g.zones) {
		z.life--;
		if (!z.mine && g.tick % 10) continue;
		const t = g.towers.find((t) => t.id === z.owner);
		if (!t) {
			z.life = 0;
			continue;
		}
		const targets = g.enemies.filter(
			(e) => !e.dead && dist(z, e) < (z.mine ? 3 : 2.6),
		);
		if (!targets.length) continue;
		for (const e of targets) {
			if (z.mine || z.life > 62) hit(g, t, e, z.power);
			else if (z.life > 25) e.slow = 20;
			else if (e.k < 10) e.freeze = Math.max(e.freeze, 4);
		}
		if (z.mine) {
			z.mine = false;
			z.life = t.tiers[2] >= 4 ? 105 : 0;
			z.power *= 0.15;
			if (t.tiers[0] >= 2)
				for (const e of targets) {
					e.scan = 120;
					e.repair = 0;
				}
		}
	}
	g.zones = g.zones.filter((z) => z.life > 0);
	for (const m of g.missiles) {
		const t = g.towers.find((t) => t.id === m.owner);
		if (!t) {
			m.life = 0;
			continue;
		}
		let e = g.enemies.find((q) => q.id === m.target && !q.dead);
		if (!e && t.tiers[1] >= 3)
			e = g.enemies.find(
				(q) => !q.dead && !q.hacked && (!hidden(q) || t.tiers[0] >= 2),
			);
		if (!e) {
			m.life = 0;
			continue;
		}
		m.target = e.id;
		move(
			m,
			e,
			(g.towers.some(
				(s) =>
					s.k === 18 && s.tiers[1] === 5 && poolIndex(g, t) === poolIndex(g, s),
			)
				? 1.67
				: 1.45) * (buff(g, t).over ? 1.25 : 1),
		);
		m.life--;
		if (dist(m, e) < 1.6) {
			m.life = 0;
			hit(g, t, e, m.power);
			const target = e;
			const splash = t.tiers[1] >= 4 ? 5 : 2.6;
			for (const q of g.enemies
				.filter((q) => q !== e && !q.dead && dist(target, q) < splash)
				.slice(0, t.tiers[1] >= 4 ? 8 : 1))
				hit(g, t, q, m.power * 0.65);
		}
	}
	g.missiles = g.missiles.filter((m) => m.life > 0);
}
