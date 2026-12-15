import { allowed, unlock } from "./paths";
import { dist } from "./map";
import { range } from "./towers";
import waves from "./waves.json";
import { kinds } from "./combat";
import { combat, enemy, type Enemy, type Fx } from "./combat";
import { fits, type Point } from "./map";
import { tower, type Tower, cost } from "./towers";
export class Game {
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
		return Math.round([75, 150, 280, 510, 950][t.tiers[p]] * this.discount(t));
	}
	lock(t: Tower, p: number) {
		return t.left
			? "Printing"
			: !allowed(t, p)
				? "Locked path"
				: !this.sandbox && this.xp[t.k] < unlock[t.tiers[p]]
					? `${unlock[t.tiers[p]]} XP required`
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
		return (
			waves[this.wave]
				?.split(" ")
				.map((s) => {
					const [i, n] = s.split(":").map(Number);
					return `${n} ${kinds[i]}`;
				})
				.join(" · ") ?? ""
		);
	}
	play() {
		if (this.status) return;
		if (!this.running) {
			this.wave++;
			this.pending = waves[this.wave - 1].split(" ").flatMap((s) => {
				const [i, n] = s.split(":").map(Number);
				return Array(n).fill(i);
			});
			this.delay = 0;
		}
		this.running = true;
		this.paused = false;
	}
	waveStep() {
		if (!this.running) return;
		if (this.pending.length && this.delay-- <= 0) {
			this.spawn(this.pending.shift() ?? 0);
			this.delay = Math.max(8, 24 - Math.floor(this.wave * 0.45));
		}
		combat(this);
		if (this.lives <= 0) {
			this.status = "Line breached";
			this.paused = true;
			return;
		}
		if (this.enemies.length || this.pending.length) return;
		this.playerXP += this.wave * 5 + 20;
		this.fx = [];
		this.trails = [];
		this.cleared = this.wave;
		this.running = false;
		this.cash += 65 + this.wave * 2;
		this.paused = true;
		for (const t of this.towers) if (t.left) this.finish(t);
		if (this.wave === 40) this.status = "Shipment secured";
		else if (this.auto) this.play();
	}
	xp = [0, 0, 0, 0];
	enemies: Enemy[] = [];
	fx: Fx[] = [];
	trails: (Point & { life: number; id: number })[] = [];
	spawn(k: number, d = 0) {
		const e = enemy(k, ++this.id, this.wave, d);
		this.enemies.push(e);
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
