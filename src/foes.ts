import { prefs } from "./audio";
import { type art, ink, white, metal, gold } from "./art";
import type { Game } from "./sim";
import { hidden, type Enemy } from "./combat";
import { paints } from "./line";
import { at } from "./map";
function boat(w: ReturnType<typeof art>, e: Enemy, map = 0) {
	const { group, box, disk } = w,
		p = group(),
		b = group(),
		k = e.k,
		ghost = hidden(e),
		boss = k >= 10;
	b.parent = p;
	const color = (s: string) => (ghost ? `${s}.32` : s),
		c = color(paints[k]);
	const size = boss ? 1.8 + (k - 10) * 0.35 : 0.79 + k * 0.055;
	b.scaling.setAll(size);
	disk("162444.32", 0, 0, 0.37, 1.32, 0.03, b);
	box(c, -0.22, 0, 0.96, 2.57, 1.66, 0.98, b);
	for (const i of [-1, 1]) {
		box(c, 1.12, i * 0.37, 1.05, 1.45, 0.45, 1, b).rotation.y = -i * 0.58;
		box(
			color(k === 8 ? "27f0e3" : white),
			-0.22,
			i * 0.84,
			1.18,
			2.62,
			0.07,
			0.17,
			b,
		);
		box(color(ink), -0.32, i * 0.51, 1.94, 0.84, 0.12, 0.68, b);
		box(c, -0.84, i * 0.49, 1.94, 0.21, 0.2, 1, b);
		disk(white, 0.55, i * 0.36, 1.49, 0.23, 0.12, b);
		disk(ink, 0.61, i * 0.36, 1.57, 0.115, 0.05, b);
	}
	box(c, 0.14, 0, 1.93, 0.2, 1.1, 1, b);
	box(k === 8 ? gold : c, -0.36, 0, 2.44, 1.48, 1.38, 0.25, b);
	disk(color(ink), -0.5, 0, 2.81, 0.27, 0.59, b);
	disk(c, -0.5, 0, 3.09, 0.32, 0.14, b);
	if (k === 8)
		for (let i = 0; i < 5; i++)
			box(paints[i], -0.94 + i * 0.28, 0, 2.58, 0.27, 1.36, 0.06, b);
	if ([5, 6, 7, 8, 9].includes(k))
		for (const i of [-1, 1])
			box(gold, 0.9, i * 0.21, 1.66, 0.6, 0.12, 0.1, b).rotation.y = i * 0.65;
	if (boss)
		for (const i of [-1, 1]) {
			box(ink, -0.2, i * 1.01, 1, 2.6, 0.5, 0.75, b);
			for (let j = 0; j <= k - 10; j++)
				disk(gold, 0.7 - j * 0.62, i * 1.05, 1.55, 0.21, 0.55, b);
		}
	const tiles = Array.from({ length: boss ? 3 : 0 }, (_, i) =>
		box(gold, -0.85 + i * 0.5, -0.58, 2.62, 0.36, 0.17, 0.21, b),
	);
	const plates = Array.from({ length: e.full ? 5 : 0 }, (_, i) =>
		box(metal, -1.22 + i * 0.51, 0, 1.05, 0.44, 1.92, 1.04, b),
	);
	if (e.heal) disk("50ef8c", -0.5, 0, 2.88, 0.34, 0.29, b);
	const nozzle = disk(gold, 0, 0, 3.74, 0.21, 0.67, b);
	const aura = disk("35eeff.5", 0, 0, 0.43, 1.72, 0.06, b);
	const bar = box("85ed59", 0, 0, 3.45, 2.5, 0.13, 0.14, p);
	return {
		p,
		key: [e.k, ghost, e.full, e.heal].join(),
		update(e: Enemy) {
			p.position.set(
				e.x,
				e.tow && !prefs.motion ? 6 * Math.sin((Math.PI * e.tow) / 15) : 0,
				-e.y,
			);
			const a = at(e.d - 0.5, map),
				z = at(e.d + 0.5, map);
			b.rotation.y = Math.atan2(z.y - a.y, z.x - a.x);
			tiles.forEach((m, i) => {
				m.setEnabled(i >= e.phase);
			});
			plates.forEach((m, i) => {
				m.setEnabled(i < (5 * e.armor) / e.full);
				m.material = w.mat(e.heat ? "ff6838" : e.corrosion ? "c8fc47" : metal);
			});
			nozzle.setEnabled(e.heal && e.repair >= 75);
			aura.setEnabled(!!(e.scan || e.identified || e.warning || e.freeze));
			aura.material = w.mat(e.warning ? "ff3526.8" : "35eeff.5");
			bar.setEnabled(e.hp < e.max || boss);
			bar.position.y = size * 3.55;
			bar.scaling.x = Math.max(0.01, e.hp / e.max) * size;
		},
	};
}
export function foes(w: ReturnType<typeof art>) {
	const { box } = w,
		list = new Map<number, ReturnType<typeof boat>>(),
		rays: ReturnType<typeof box>[] = [];
	return (g: Game) => {
		const live = new Set(g.enemies.map((e) => e.id));
		for (const [id, u] of list)
			if (!live.has(id)) {
				u.p.dispose();
				list.delete(id);
			}
		for (const e of g.enemies) {
			let u = list.get(e.id);
			if (!u || u.key !== [e.k, hidden(e), e.full, e.heal].join()) {
				u?.p.dispose();
				u = boat(w, e, g.map);
				list.set(e.id, u);
			}
			u.update(e);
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
		if (!prefs.motion)
			for (const e of g.events) {
				const r = (12 - e.life) * 0.22;
				for (let j = 0; j < 4; j++) {
					const a = j * 1.57 + r;
					stroke(
						e.x + r * Math.cos(a),
						e.y + r * Math.sin(a),
						2,
						0.75,
						0.35,
						a,
						e.kind === "metal"
							? metal
							: e.kind === "scan"
								? "22ffff"
								: paints[e.k],
					);
				}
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
			if (f.k === 10) {
				mark(d / 2, 0, d, 0.2 + b * 0.04, "ffd133");
				for (const side of [-1, 1])
					mark(d - 0.5, side * 0.5, 1.6, 0.34, "fff8aa", side * 0.6);
			} else if (f.k === 11) {
				for (let n = 0; n < 8; n++) {
					const angle = (n * Math.PI) / 4;
					mark(
						d + Math.cos(angle) * flight * 2,
						Math.sin(angle) * flight * 2,
						1,
						0.33 + c * 0.06,
						b >= 3 ? "ffcc89" : "ff699a",
						angle + Math.PI / 2,
					);
				}
			} else if (f.k === 12) {
				mark(pos, 0, 2 + c * 0.25, 1.35, "ff571d");
				mark(pos, 0, 1.7, 0.66, "fff88d", 0, 2.85);
			} else if (f.k === 13) {
				for (let j = 0; j < 4; j++)
					mark(
						pos - j,
						0.42 * Math.sin(j + pos),
						0.67,
						0.66,
						j % 2 ? "d182ff" : "3dffe5",
					);
			} else if (f.k === 14) {
				for (let j = 0; j < 3; j++)
					mark(pos, 0, 1.65, 0.31, "a8ffff", j * 1.047);
			} else if (f.k === 8) {
				mark(pos, 0, 1.45 + c * 0.3, 1.05 + b * 0.12, "ff4a18");
				mark(pos + 0.22, 0, 0.86, 0.56, "ffde57", 0, 2.8);
				mark(pos - 1, 0, 1 + a * 0.4, 0.28, "ff9f3b");
			} else if (f.k === 4) {
				mark(pos, 0, 1 + c * 0.24, 0.9 + b * 0.15, "ff549e");
				mark(pos - 0.45, 0, 0.55, 0.42, "ffcee4", 0, 2.78);
			} else if (f.k === 5) {
				for (const side of [-1, 1])
					mark(d, 0, 2 + a * 0.4, 0.17, "53fff0", side * 0.8);
				mark((d + start) / 2, 0, d - start, 0.1 + b * 0.05, "27f5ce");
			} else if (f.k === 6) {
				for (let j = 0; j < 5; j++)
					mark(
						start + ((j + 0.5) * (d - start)) / 5,
						0,
						(d - start) / 4,
						0.23 + c * 0.07,
						j % 2 ? "8f7bff" : "62f8ff",
						j % 2 ? 0.32 : -0.32,
					);
			} else if (f.k === 0) {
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
