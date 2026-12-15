import { prefs } from "./audio";
import { type art, ink, white, metal, gold } from "./art";
import type { Game } from "./sim";
import type { Enemy } from "./combat";
export function foes(w: ReturnType<typeof art>) {
	const { group, box, disk } = w;
	const paints = [
		"ff48a0",
		"ff6341",
		"ffa52a",
		"42dfad",
		"58b6ff",
		"45415f",
		"a6fff8",
		"cf82fb",
		"ff4835",
		"ffb219",
	];
	function make(e: Enemy) {
		const k = e.k,
			c = paints[k],
			p = group(),
			b = group();
		b.parent = p;
		disk("193041.35", 0.18, 0.25, 0.4, 1.22, 0.04, p);
		if (k === 1) {
			for (let i = 0; i < 5; i++)
				disk(
					c,
					Math.cos(i * 1.25) * 0.75,
					Math.sin(i * 1.25) * 0.7,
					1,
					0.64,
					0.85,
					b,
					8,
				);
		} else if (k === 2) {
			box(c, 0, 0, 0.9, 2.9, 1.6, 0.9, b);
			box(white, 0.4, 0, 1.6, 1.25, 1.5, 0.7, b);
			disk(ink, 0.6, 0, 2.1, 0.3, 0.5, b);
		} else {
			box(ink, 0, 0, 0.97, 2.15, 2.15, 1.2, b);
			box(c, 0, 0, 1.32, 2.07, 2.07, 1.32, b);
		}
		if (k === 4 || k >= 7) {
			for (const s of [-1, 1]) disk(ink, 1.25 * s, 0, 1.5, 0.5, 0.7, b);
			box(metal, 0, -1, 1.55, 2.4, 0.55, 1, b);
		}
		if (k === 7) {
			b.position.y = 2;
			for (const s of [-1, 1])
				box(white, s * 1.3, 0, 2.25, 1.65, 0.22, 0.12, b);
		}
		if (k === 9)
			for (const s of [-1, 1]) box(gold, -1.6, s * 0.76, 1, 2, 0.3, 0.3, b);
		if (k === 4) {
			box(white, 0, -0.67, 2, 0.75, 0.24, 0.2, b);
			box(white, 0, -0.67, 2, 0.24, 0.75, 0.2, b);
		}
		if (k >= 8) p.scaling.setAll(2);
		for (const i of [-1, 1]) {
			disk(white, i * 0.5, 0.22, 2.11, 0.41, 0.15, b, 10);
			disk(ink, i * 0.43, 0.31, 2.24, 0.24, 0.14, b, 8);
		}
		const bar = box("87ef66", 0, -1.32, 2.45, 2.4, 0.24, 0.12, b);
		const shell = box(gold, 0, 0.95, 1.85, 2.1, 0.18, 0.25, b);
		return { p, b, bar, shell };
	}
	const list = new Map<number, ReturnType<typeof make>>();
	const rays: ReturnType<typeof box>[] = [];
	return (g: Game) => {
		const ids = new Set(g.enemies.map((e) => e.id));
		for (const [id, u] of list)
			if (!ids.has(id)) {
				u.p.dispose();
				list.delete(id);
			}
		for (const e of g.enemies) {
			let u = list.get(e.id);
			if (!u) {
				u = make(e);
				list.set(e.id, u);
			}
			u.p.position.set(e.x, 0, -e.y);
			u.b.rotation.y = prefs.motion ? 0 : Math.sin(g.tick * 0.16 + e.id) * 0.1;
			u.bar.scaling.x = e.hp / e.max;
			u.bar.setEnabled(e.hp < e.max || e.k >= 8);
			u.bar.material = w.mat(
				e.warning ? "ff3322" : e.slow ? "4efafa" : "87ef66",
			);
			u.b.scaling.y = e.k < 4 ? 0.55 + 0.15 * Math.ceil((e.hp / e.max) * 3) : 1;
			u.shell.setEnabled(!!e.armor || e.mark > 0 || e.warning > 0);
		}
		let i = 0;
		function stroke(
			x: number,
			y: number,
			h: number,
			len: number,
			width: number,
			angle: number,
			color: string,
		) {
			rays[i] ??= box(white, 0, 0, 0, 1, 1, 1);
			const m = rays[i++];
			m.setEnabled(true);
			m.position.set(x, h, -y);
			m.scaling.set(len, 0.15, width);
			m.rotation.y = angle;
			m.material = w.mat(color);
		}
		for (const f of g.fx) {
			const [a, b, c] = f.tiers ?? [0, 0, 0];
			const dx = f.b.x - f.a.x,
				dy = f.b.y - f.a.y,
				d = Math.hypot(dx, dy) || 0.01,
				angle = Math.atan2(dy, dx);
			const start = Math.min(3, d * 0.5),
				flight = prefs.motion ? 0.8 : 1 - (f.life - 1) / 6;
			const mark = (
				s: number,
				offset: number,
				len: number,
				width: number,
				col: string,
				tilt = 0,
				h = 2.6,
			) =>
				stroke(
					f.a.x + (dx * s - dy * offset) / d,
					f.a.y + (dy * s + dx * offset) / d,
					h,
					len,
					width,
					angle + tilt,
					col,
				);
			const pos = start + (d - start) * flight;
			if (f.k === 0) {
				const size = 0.84 + c * 0.29;
				const rail = b >= 2 ? ((f.lane ?? 0) % 2 ? 1 : -1) : 0;
				const offset = rail * (1 - flight) * 1.35;
				if (a) mark(pos - 1, offset, 1 + a * 0.49, 0.14 + a * 0.04, "55edff");
				mark(pos, offset, size + 0.28, 0.54 + c * 0.11, ink);
				mark(pos, offset, size, 0.37 + c * 0.1, c ? "ff851a" : gold, 0, 2.78);
				if (b) mark(pos - 0.48, offset, 0.27, 0.55, "cf9bff", 0, 2.9);
				if (c >= 3) mark(pos + size * 0.45, offset, 0.5, 0.58, white, 0, 2.98);
			} else if (f.k === 1) {
				const col =
					c >= 3
						? "ff5126"
						: c
							? "ffad42"
							: b === 5
								? ["2bf8ff", "ec86ff", "92ff52", "ffde50"][(f.lane ?? 0) % 4]
								: a >= 3
									? "fff162"
									: "16ecff";
				const thickness = 0.33 + 0.07 * c + 0.035 * a;
				mark((d + start) / 2, 0, d - start, thickness, col);
				mark((d + start) / 2, 0, d - start, 0.11 + 0.025 * a, white, 0, 2.8);
				if (b)
					for (let j = 0; j < Math.min(3, b); j++)
						mark(
							start + ((flight + j / 3) % 1) * (d - start),
							0,
							0.54,
							0.86,
							"e7aeff",
							0,
							2.92,
						);
			} else {
				for (let j = 0; j < 3 + Math.min(2, b); j++) {
					const v = (flight + j * 0.21) % 1,
						s = start + (d - start) * v,
						o = (j % 2 ? 1 : -1) * v * (0.65 + 0.15 * b);
					mark(
						s,
						o,
						0.55 + a * 0.15,
						0.4 + c * 0.06,
						c >= 2 ? "bdff39" : "8ceaff",
						0.7,
					);
					if (b >= 3 || a >= 3) mark(s, o, 1, 0.22, white, -0.84, 2.83);
				}
			}
			if (f.life <= 2 || f.k === 1)
				for (const tilt of [0.78, -0.78])
					mark(
						d,
						0,
						0.87 + c * 0.23,
						0.23,
						f.k === 0 ? gold : white,
						tilt,
						3.14,
					);
		}
		for (const f of g.trails) {
			rays[i] ??= box(white, 0, 0, 0, 1, 1, 1);
			const m = rays[i];
			i++;
			m.setEnabled(true);
			m.position.set(f.x, 0.36, -f.y);
			m.scaling.set(2, 0.05, 2);
			m.material = w.mat("ff7022");
		}
		while (i < rays.length) rays[i++].setEnabled(false);
	};
}
