import { prices } from "./catalog";
import { initFarm, runFarms, demolish } from "./fleet";
import { cast, type Zone, type Missile } from "./systems";
import { names, heroLevel, yieldCount } from "./towers";
import { allowed, unlock } from "./paths";
import { dist, maps } from "./map";
import { range } from "./towers";
import { groups } from "./line";
import type { Event } from "./combat";
import { kinds } from "./combat";
import { combat, enemy, type Enemy, type Fx } from "./combat";
import { fits, terrain, type Point } from "./map";
import { tower, type Tower, cost } from "./towers";
export const powers = [
	{
		name: "Collection Chute",
		price: 50,
		range: 18,
		description:
			"Automatically collects filament from Recyclers within 18 units.",
	},
	{
		name: "Frost Vent",
		price: 75,
		range: 14,
		description:
			"Every 6 seconds, slows nearby Benchys for 3 seconds and pauses repairs.",
	},
];
export class Game {
	onIncome?(chute: Point & { id: number }, grams: number): void;
	onMachine?(k: number, tiers: number[]): void;
	hero = 1;
	zones: Zone[] = [];
	missiles: Missile[] = [];
	prep = 0;
	temperatures: number[] = [];
	get champion() {
		return this.towers.find((t) => t.k >= 12 && t.k < 15);
	}
	recruit(p: Point) {
		const k = 12 + this.hero;
		if (this.status || this.reason(p, k)) return false;
		const t: Tower = tower(p, k, ++this.id);
		t.spent = k === 13 ? 650 : 300;
		this.cash -= t.spent;
		if (this.running) {
			t.price = t.spent;
			t.left = t.duration = 45;
		}
		this.towers.push(t);
		return true;
	}
	special() {
		const t = this.champion;
		if (
			!t ||
			t.left ||
			t.cd ||
			heroLevel(t) < 3 ||
			!this.running ||
			this.paused ||
			this.status
		)
			return false;
		if (t.k === 13) return cast(this, t, 0);
		if (t.k === 12) t.active = 180;
		else
			for (const e of this.enemies)
				e.freeze = Math.max(e.freeze, e.k >= 10 ? 21 : 60);
		t.cd = 900;
		this.onMachine?.(t.k, [5, 5, 5]);
		return true;
	}
	credits = 0;
	medals = maps.map(() => 0);
	inventory = [2, 0];
	fixtures: (Point & { id: number; kind: number })[] = [];
	get prize() {
		return this.sandbox ? 0 : [50, 75, 100, 125][this.target / 20 - 2];
	}
	purchase(i: number) {
		const item = powers[i];
		if (!item || this.sandbox || this.credits < item.price) return false;
		this.credits -= item.price;
		this.inventory[i]++;
		return true;
	}
	deploy(p: Point, i: number) {
		if (!powers[i] || this.status || this.reason(p, i + 15)) return false;
		if (!this.sandbox) this.inventory[i]--;
		this.fixtures.push({ ...p, id: ++this.id, kind: i });
		this.autoCollect();
		return true;
	}
	autoCollect(source?: Tower) {
		for (const t of source ? [source] : this.towers) {
			if (t.k !== 3 || !this.bins[t.id]?.count) continue;
			const chute = this.fixtures.find(
				(f) => !f.kind && dist(f, t) <= powers[0].range,
			);
			if (!chute) continue;
			const grams = this.collect(t.id);
			this.onIncome?.(chute, grams);
			this.onMachine?.(15, [0, 0, 0]);
		}
	}
	nextMatch(map: number, target: number) {
		const fresh = new Game();
		fresh.hero = this.hero;
		fresh.map = map;
		fresh.configure(target);
		fresh.xp = [...this.xp];
		fresh.lifetime = [...this.lifetime];
		fresh.plans = this.plans.map((row) => row.slice());
		fresh.playerXP = this.playerXP;
		fresh.credits = this.credits;
		fresh.medals = [...this.medals];
		fresh.inventory = [...this.inventory];
		return fresh;
	}

	configure(target: number) {
		if (this.wave || this.towers.length || ![40, 60, 80, 100].includes(target))
			return;
		this.target = target;
		const i = target / 20 - 2;
		this.lives = [200, 150, 100, 1][i];
		this.cash = [750, 650, 600, 550][i];
	}
	map = 0;
	bins: Record<
		number,
		{
			count: number;
			made: number;
			scrap: number;
			age: number;
			curls?: { x: number; y: number; n: number }[];
			serial?: number;
		}
	> = {};
	drop(t: Tower, n: number) {
		this.bins[t.id] ??= { count: 0, made: 0, scrap: 0, age: 0 };
		const bin = this.bins[t.id];
		if (n > 0) {
			bin.curls ??= [];
			const curls = bin.curls;
			if (!curls.length && bin.count)
				curls.push({ x: t.x, y: t.y + 3, n: bin.count });
			const seed = (bin.serial ?? 0) + 1;
			bin.serial = seed;
			const angle =
				(Math.sin(t.id * 513 + seed * 271 + this.wave * 137) * 43758.54) %
				(Math.PI * 2);
			// Use a separate seeded scatter so pickups never change the wave RNG.
			let best = -Infinity,
				x = t.x,
				y = t.y;
			if (curls.length < 8) {
				for (let i = 0; i < 28; i++) {
					const a = angle + i * 2.39996,
						r = 5.6 + 1.7 * Math.abs(Math.sin(seed * 42 + t.id + i));
					const q = { x: t.x + r * Math.cos(a), y: t.y + r * Math.sin(a) };
					if (q.x < 4 || q.x > 116 || q.y < 10 || q.y > 70) continue;
					let clearance = 7;
					for (const other of curls)
						clearance = Math.min(clearance, dist(q, other));
					for (const other of this.towers)
						clearance = Math.min(clearance, dist(q, other) - 0.6);
					if (clearance > best) {
						best = clearance;
						x = q.x;
						y = q.y;
					}
					if (best >= 4.2) break;
				}
				curls.push({ x, y, n });
			} else curls[seed % 8].n += n;
		}
		bin.count += n;
		if (n > 0) this.onMachine?.(3, t.tiers);
		if (n > 0) this.autoCollect(t);
		if (!this.sandbox) this.work[3] += 20 * n;
		return bin;
	}
	produce(t: Tower, finish = false) {
		if (t.k !== 3 || (t.left && t.path < 0)) return;
		const [, b, c] = t.tiers,
			bin = this.drop(t, 0);
		if (!finish) bin.age++;
		const due = finish
			? yieldCount(t)
			: Math.min(
					yieldCount(t),
					Math.floor(bin.age / [120, 96, 75, 55, 38, 25][b]),
				);
		if (due > bin.made) {
			this.drop(t, due - bin.made);
			bin.made = due;
		}
		if (!finish && b === 5 && bin.age <= 720 && bin.age % 90 === 0)
			this.drop(t, 1);
		if (
			finish &&
			this.towers.some(
				(q) => q.k === 19 && q.tiers[1] >= 4 && dist(q, t) <= range(t),
			)
		)
			this.drop(t, 1);
		if (finish && c === 5)
			this.drop(
				t,
				Math.min(
					8,
					this.towers.filter(
						(q) =>
							q !== t && dist(q, t) <= range(t) && (!q.left || q.path >= 0),
					).length,
				),
			);
	}
	collect(id: number, curl?: Point & { n: number }) {
		const bin = this.bins[id];
		if (!bin?.count) return 0;
		let n = bin.count;
		if (curl && bin.curls?.length) {
			const i = bin.curls.indexOf(curl);
			if (i < 0) return 0;
			n = bin.curls.splice(i, 1)[0].n;
		} else bin.curls = [];
		const grams = 20 * n;
		this.earn(grams);
		bin.count -= n;
		return grams;
	}
	chill = 0;
	rentals = 0;
	get rent() {
		return 100 + this.rentals * 75;
	}
	coolBend() {
		if (this.chill || this.status || this.cash < this.rent) return false;
		this.cash -= this.rent;
		this.rentals++;
		this.chill = 450;
		return true;
	}
	target = 40;
	freeplay = false;
	fraction = 0;
	plans = Array.from({ length: names.length }, () => [0, 0, 0]);
	work = names.map(() => 0);
	investment = names.map(() => 0);
	lastXP = names.map(() => 0);
	lifetime = names.map(() => 0);
	events: Event[] = [];
	pay(n: number) {
		this.fraction +=
			n * (this.freeplay ? 0.5 / (1 + Math.max(0, this.wave - 100) / 100) : 1);
		const m = Math.floor(this.fraction);
		this.earn(m);
		this.fraction -= m;
	}
	research(k: number, p: number) {
		if (this.sandbox || !this.plans[k]) return false;
		const price = unlock[this.plans[k][p]];
		if (!price || this.xp[k] < price) return false;
		this.xp[k] -= price;
		this.plans[k][p]++;
		return true;
	}
	reward() {
		if (this.sandbox) return;
		const total = (v: number[]) => v.reduce((a, b) => a + b, 0),
			inv = total(this.investment),
			output = total(this.work);
		const pool = Math.round(
			(100 + this.wave * 25) *
				([1, 1.25, 1.5, 2][this.target / 20 - 2] ?? 1) *
				(this.freeplay ? 0.25 : 1),
		);
		this.lastXP = this.xp.map((_, i) => {
			const share = inv ? this.investment[i] / inv : 0;
			return (
				pool * (0.6 * share + 0.4 * (output ? this.work[i] / output : share))
			);
		});
		for (let i = 0; i < names.length; i++) {
			this.xp[i] += this.lastXP[i];
			this.lifetime[i] += this.lastXP[i];
		}
		this.playerXP += Math.round(pool / 5);
	}
	continue() {
		if (this.status !== "Shipment secured") return;
		this.status = "";
		this.freeplay = true;
		this.paused = true;
	}

	discount(p: Point) {
		return this.towers.some(
			(t) => t.k === 3 && t.tiers[2] === 5 && dist(t, p) <= range(t),
		)
			? 0.8
			: 1;
	}
	base(p: Point, k: number) {
		return Math.round(cost[k] * this.discount(p));
	}
	price(t: Tower, p: number) {
		const costs =
			prices[t.k]?.[p] ??
			(t.k === 3
				? p === 1
					? [200, 325, 800, 1550, 12000]
					: [250, 300, 850, 1750, p === 0 ? 19500 : 15750]
				: t.k === 7
					? [175, 300, 700, 1650, 3700]
					: [75, 180, 500, 1450, 4000]);
		return Math.round(costs[t.tiers[p]] * this.discount(t));
	}
	lock(t: Tower, p: number) {
		return t.left
			? "Printing"
			: !allowed(t, p)
				? "Locked path"
				: t.tiers[p] === 4 &&
						this.towers.some(
							(q) =>
								q !== t &&
								q.k === t.k &&
								(q.tiers[p] === 5 || (q.tiers[p] === 4 && q.path === p)),
						)
					? "Already deployed"
					: !this.sandbox && this.plans[t.k][p] <= t.tiers[p]
						? `${unlock[t.tiers[p]]} XP • research`
						: this.price(t, p) > this.cash
							? "Need filament"
							: "";
	}
	upgrade(t: Tower, p: number) {
		if (!this.lock(t, p)) return this.queue(t, p, this.price(t, p));
		return false;
	}
	playerXP = 0;
	status = "";
	sandbox = false;
	pending: number[] = [];
	delay = 0;
	cleared = 0;
	preview() {
		return groups(this.wave + 1, this.seed)
			.map(
				(q) =>
					`${q.count} ${kinds[q.k]}${q.mods ? ` [${Array.from(q.mods, (m) => (({ C: "Clear", R: "Repair", L: "Light", M: "Medium", H: "Heavy", I: "Industrial" }) as Record<string, string>)[m]).join("+")}]` : ""}`,
			)
			.join(" · ");
	}
	play() {
		if (this.status) return;
		if (!this.running) {
			this.events = [];
			for (const bin of Object.values(this.bins)) {
				bin.made = 0;
				bin.age = 0;
				bin.scrap = 0;
			}
			this.wave++;
			this.work.fill(0);
			this.investment.fill(0);
			this.pending = groups(this.wave, this.seed).flatMap((q) =>
				Array(q.count).fill(q.code),
			);
			this.delay = 0;
		}
		if (this.prep) {
			while (this.prep > 0) {
				this.prep--;
				runFarms(this, true);
			}
		}
		this.running = true;
		this.paused = false;
	}
	waveStep() {
		if (!this.running) return;
		if (this.tick % 180 === 1)
			for (const f of this.fixtures)
				if (f.kind === 1)
					for (const e of this.enemies)
						if (dist(e, f) <= powers[1].range) {
							e.slow = Math.max(e.slow, 90);
							this.onMachine?.(16, [0, 0, 0]);
						}
		if (this.pending.length && this.delay-- <= 0) {
			this.spawn(this.pending.shift() ?? 0);
			this.delay = Math.max(3, Math.ceil(24 / (1 + this.wave * 0.022)));
		}
		for (const t of this.towers)
			if ((t.k < 12 || t.k >= 17) && (!t.left || t.path >= 0))
				this.investment[t.k] += t.spent;
		for (const t of this.towers) this.produce(t);
		combat(this);
		if (this.chill) this.chill--;
		if (this.lives <= 0) {
			this.status = "Line breached";
			this.paused = true;
			return;
		}
		if (this.enemies.length || this.pending.length) return;
		for (const t of this.towers)
			if (t.k === 7 && !t.left) {
				const bonus = (t.tiers[2] === 5 ? 150 : 12) + t.tiers[0] * 6;
				this.pay(bonus);
				if (!this.sandbox) this.work[7] += bonus;
			}
		for (const t of this.towers) {
			this.produce(t, true);
			if ((t.k === 3 || t.k === 7) && (!t.left || t.path >= 0)) {
				t.chain++;
				t.focus = 0;
			}
		}
		const hero = this.champion;
		if (hero && !hero.left) {
			hero.xp++;
			const lv = heroLevel(hero);
			hero.tiers =
				hero.k === 13
					? [Math.floor(lv / 4), Math.floor(lv / 5), Math.floor(lv / 4)]
					: [Math.floor(lv / 3), Math.floor(lv / 4), Math.floor(lv / 2)];
		}
		this.reward();
		this.fx = [];
		this.trails = [];
		this.missiles = [];
		this.prep = this.towers.some((t) => t.k === 17) ? 150 : 0;
		this.cleared = this.wave;
		this.running = false;
		this.pay(75 + Math.min(100, this.wave) * 3);
		this.paused = true;
		for (const t of this.towers) if (t.left) this.finish(t);
		if (!this.freeplay && this.wave === this.target) {
			this.status = "Shipment secured";
			this.credits += this.prize;
			if (!this.sandbox) this.medals[this.map] |= 1 << (this.target / 20 - 2);
		} else if (this.auto) this.play();
	}
	xp = names.map(() => 0);
	enemies: Enemy[] = [];
	fx: Fx[] = [];
	trails: (Point & { life: number; id: number })[] = [];
	spawn(k: number, d = 0): Enemy {
		const e = enemy(k, ++this.id, this.wave, d, this.map);
		this.enemies.push(e);
		if (e.k >= 10)
			this.events.push({ x: e.x, y: e.y, k: e.k, life: 11, kind: "boss" });
		return e;
	}
	queue(t: Tower, path: number, price: number) {
		if (t.left || !this.towers.includes(t) || price > this.cash) return false;
		t.path = path;
		t.price = price;
		this.cash -= price;
		t.duration = t.left = this.running
			? [15, 23, 30, 45, 90][t.tiers[path]]
			: 0;
		if (!t.left) this.finish(t);
		return true;
	}
	finish(t: Tower) {
		if (t.path >= 0) {
			t.tiers[t.path]++;
			t.spent += t.price;
		}
		t.left = t.price = 0;
		t.path = -1;
	}
	cancel(t: Tower) {
		if (!this.towers.includes(t) || !t.left) return;
		this.cash += t.price;
		if (t.path < 0) this.towers.splice(this.towers.indexOf(t), 1);
		t.path = -1;
		t.price = t.left = 0;
	}
	lives = 200;
	earned?: number;
	soldStats?: { kills: number; damage: number; best: number; kind: number };
	earn(grams: number) {
		this.cash += grams;
		this.earned = (this.earned ?? 0) + grams;
	}
	recap() {
		const total = { ...(this.soldStats ?? { kills: 0, damage: 0, best: 0, kind: 0 }) };
		for (const t of this.towers) this.addStats(total, t);
		return total;
	}
	private addStats(total: NonNullable<Game["soldStats"]>, t: Tower) {
		total.kills += t.kills;
		total.damage += t.damage;
		if (t.kills > total.best) {
			total.best = t.kills;
			total.kind = t.k;
		}
	}
	cash = 750;
	wave = 0;
	running = false;
	auto = false;
	id = 0;
	towers: Tower[] = [];
	reason(p: Point, k: number) {
		const error = terrain(p, this.map, k);
		if (error) return error;
		if (!fits(p, [...this.towers, ...this.fixtures], this.map, k))
			return k === 3 || k === 7 || k === 17
				? "Large base · needs 4× the floor area"
				: "Clear the belt, machines and edges";
		if (k >= 12 && k < 15)
			return this.champion
				? "Hero already deployed"
				: this.cash < (k === 13 ? 650 : 300)
					? k === 13
						? "Need 650 g"
						: "Need 300 g"
					: "";
		if (k >= 15 && k < 17)
			return this.sandbox || this.inventory[k - 15]
				? ""
				: "Buy an ability first";
		return this.cash < this.base(p, k) ? "Need more filament" : "";
	}
	place(p: Point, k: number) {
		if (!cost[k] || this.reason(p, k)) return;
		const t: Tower = tower(p, k, ++this.id);
		t.spent = this.base(p, k);
		if (this.running) {
			t.left = t.duration = 45;
			t.price = t.spent;
		}
		this.cash -= t.spent;
		if (k === 17) initFarm(this, t);
		if (k === 18) t.origin = { ...p };
		this.towers.push(t);
		return t;
	}
	sell(t: Tower) {
		if (!t.left && this.towers.includes(t)) {
			if (this.bins[t.id]?.count) return;
			if (t.k === 17) demolish(this, t);
			delete this.bins[t.id];
			this.addStats(this.soldStats ??= { kills: 0, damage: 0, best: 0, kind: 0 }, t);
			this.cash += Math.floor(t.spent * 0.7);
			this.towers = this.towers.filter((q) => q !== t);
			this.enemies = this.enemies.filter((e) => !e.dead);
		}
	}
	tick = 0;
	seed = 42;
	paused = true;
	speed = 1;
	random() {
		this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
		return this.seed / 4294967296;
	}
	step() {
		this.tick++;
		for (const t of this.towers) if (t.left && !--t.left) this.finish(t);
		this.waveStep();
	}
	hash() {
		let h = 0;
		for (const c of JSON.stringify(this))
			h = Math.imul(h ^ c.charCodeAt(0), 16777619);
		return h >>> 0;
	}
}
export class Clock {
	remainder = 0;
	advance(g: Game, ms: number) {
		if (g.prep && !g.status && !g.running) {
			this.remainder += ms * 30;
			while (this.remainder >= 1000 && g.prep) {
				this.remainder -= 1000;
				g.prep--;
				runFarms(g, true);
			}
			if (!g.prep) this.remainder = 0;
			return;
		}
		if (g.paused) return;
		this.remainder += ms * 30 * g.speed;
		while (this.remainder >= 999.999999 && !g.paused) {
			this.remainder -= 1000;
			g.step();
		}
		if (g.paused) this.remainder = 0;
	}
}
