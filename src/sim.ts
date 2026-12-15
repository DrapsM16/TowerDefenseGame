import { names } from "./towers";
import { allowed, unlock } from "./paths";
import { dist } from "./map";
import { range } from "./towers";
import { groups } from "./line";
import type { Event } from "./combat";
import { kinds } from "./combat";
import { combat, enemy, type Enemy, type Fx } from "./combat";
import { fits, type Point } from "./map";
import { tower, type Tower, cost } from "./towers";
export class Game {
	configure(target: number) {
		if (this.wave || this.towers.length || ![40, 60, 80, 100].includes(target))
			return;
		this.target = target;
		const i = target / 20 - 2;
		this.lives = [200, 150, 100, 1][i];
		this.cash = [750, 650, 600, 550][i];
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
		this.cash += m;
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
		return Math.round(
			[75, 180, 500, 1450, 4000][t.tiers[p]] * this.discount(t),
		);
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
			this.wave++;
			this.work.fill(0);
			this.investment.fill(0);
			this.pending = groups(this.wave, this.seed).flatMap((q) =>
				Array(q.count).fill(q.code),
			);
			this.delay = 0;
		}
		this.running = true;
		this.paused = false;
	}
	waveStep() {
		if (!this.running) return;
		if (this.pending.length && this.delay-- <= 0) {
			this.spawn(this.pending.shift() ?? 0);
			this.delay = Math.max(3, Math.ceil(24 / (1 + this.wave * 0.022)));
		}
		for (const t of this.towers)
			if (!t.left || t.path >= 0) this.investment[t.k] += t.spent;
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
		this.reward();
		this.fx = [];
		this.trails = [];
		this.cleared = this.wave;
		this.running = false;
		this.pay(75 + Math.min(100, this.wave) * 3);
		this.paused = true;
		for (const t of this.towers) if (t.left) this.finish(t);
		if (!this.freeplay && this.wave === this.target)
			this.status = "Shipment secured";
		else if (this.auto) this.play();
	}
	xp = names.map(() => 0);
	enemies: Enemy[] = [];
	fx: Fx[] = [];
	trails: (Point & { life: number; id: number })[] = [];
	spawn(k: number, d = 0) {
		const e = enemy(k, ++this.id, this.wave, d);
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
	cash = 750;
	wave = 0;
	running = false;
	auto = false;
	id = 0;
	towers: Tower[] = [];
	reason(p: Point, k: number) {
		return !fits(p, this.towers)
			? "Clear the belt, machines and edges"
			: this.cash < this.base(p, k)
				? "Need more filament"
				: "";
	}
	place(p: Point, k: number) {
		if (!cost[k] || this.reason(p, k)) return;
		const t = tower(p, k, ++this.id);
		t.spent = this.base(p, k);
		if (this.running) {
			t.left = t.duration = 45;
			t.price = t.spent;
		}
		this.cash -= t.spent;
		this.towers.push(t);
		return t;
	}
	sell(t: Tower) {
		if (!t.left && this.towers.includes(t)) {
			this.cash += Math.floor(t.spent * 0.7);
			this.towers = this.towers.filter((q) => q !== t);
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
		if (g.paused) return;
		this.remainder += ms * 30 * g.speed;
		while (this.remainder >= 999.999999 && !g.paused) {
			this.remainder -= 1000;
			g.step();
		}
		if (g.paused) this.remainder = 0;
	}
}
