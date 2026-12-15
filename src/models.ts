import { accents } from "./badges";
import "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { prefs } from "./audio";
import { type art, colors, ink, white, metal, gold } from "./art";
import { type Tower, range } from "./towers";
export function models(w: ReturnType<typeof art>) {
	const { box, disk, group } = w;
	// Keep a single geometry buffer for repeated machine parts.
	const templates = new Map<string, Mesh>();
	function make(t: Tower) {
		const p = group(t.x, t.y),
			c = colors[t.k],
			head = group(0, 0, 1.55);
		head.parent = p;
		disk("173242.3", 0.35, 0.35, 0.03, 2.55, 0.05, p);
		disk(ink, 0, 0, 0.28, 2.4, 0.48, p);
		disk(metal, 0, 0, 0.58, 2.18, 0.24, p);
		disk(c, 0, 0, 0.9, 1.75, 0.52, p);
		for (let i = 0; i < 6; i++) {
			const a = (i * Math.PI) / 3;
			box(
				gold,
				2 * Math.sin(a),
				2 * Math.cos(a),
				0.74,
				0.6,
				0.32,
				0.2,
				p,
			).rotation.y = -a;
		}
		if (t.k < 2) {
			const barrel = (x: number, r: number, l: number, col: string) =>
				(disk(col, x, 0, 0.62, r, l, head, 12).rotation.z = Math.PI / 2);
			box(ink, -0.45, 0, 0.25, 2.65, 2.6, 1.5, head);
			box(c, -0.55, 0, 1, 2.55, 2.33, 1.36, head);
			box(t.k ? white : gold, -1, 0, 1.73, 0.55, 2, 0.14, head);
			barrel(1.4, 1, 1.55, t.k ? white : metal);
			barrel(2.65, 0.72, 1.45, ink);
			barrel(3.35, 0.52, 0.66, t.k ? "37faff" : gold);
		} else if (t.k === 2) {
			disk(ink, 0, 0, 1.35, 1.55, 2.85, head);
			disk(c, 0, 0, 1.5, 1.41, 2.85, head);
			disk(white, 0, 0, 3, 1, 0.22, head);
			disk(metal, 0, 0, 3.25, 0.68, 0.35, head);
			box(white, 2.08, 0, 1.5, 1.6, 0.9, 1, head);
			box(ink, 2.9, 0, 1.5, 0.48, 1.4, 1.2, head);
		} else if (t.k === 4) {
			for (const y of [-0.85, 0.85]) {
				disk(ink, -0.58, y, 1, 0.83, 2.4, head);
				disk(c, -0.58, y, 1.1, 0.86, 1.57, head);
				disk(white, -0.58, y, 2.32, 0.53, 0.35, head);
				box(c, 1.25, y * 0.72, 0.74, 2.45, 0.95, 0.95, head);
				box(ink, 2.45, y * 0.72, 0.74, 0.5, 1.12, 1.15, head);
			}
		} else if (t.k === 5) {
			disk(white, 0, 0, 0.7, 0.53, 2, head);
			box(ink, 0, 0, 1.8, 1.65, 3.93, 1.61, head);
			box(c, 0.86, 0, 1.8, 0.21, 3.55, 1.12, head);
			box(white, 0.99, 0, 1.85, 0.13, 2.9, 0.25, head);
			for (const i of [-1, 1]) box(c, 0, i * 1.87, 1.91, 1.9, 0.4, 2.35, head);
			disk(gold, 0, 0, 2.82, 0.36, 0.48, head);
		} else if (t.k === 6) {
			disk(ink, 0, 0, 1.25, 0.77, 3.2, head);
			for (let i = 0; i < 4; i++)
				disk(
					i % 2 ? c : "899eff",
					0,
					0,
					0.22 + i * 0.62,
					1.65 - i * 0.15,
					0.37,
					head,
				);
			disk(white, 0, 0, 2.99, 0.96, 0.64, head);
			disk("28eafc", 0, 0, 3.44, 0.6, 0.36, head);
		} else if (t.k === 7) {
			box(ink, 0, 0, 0.65, 2.85, 2.8, 1.9, head);
			for (const y of [-1.33, 1.33]) box(c, 0, y, 0.85, 3.16, 0.44, 2.47, head);
			disk(c, 0, 0, 2.48, 1, 2.34, head).rotation.x = 1.57;
			for (const y of [-1.13, 1.13]) {
				disk(ink, 0, y, 2.48, 1.36, 0.27, head).rotation.x = 1.57;
				disk(white, 0, y * 1.18, 2.48, 0.52, 0.25, head).rotation.x = 1.57;
			}
			box(gold, 1.5, 0, 0.85, 0.3, 1.54, 0.45, head);
		} else {
			for (const y of [-0.95, 0.95]) {
				for (const x of [-1.19, 1.19])
					disk(ink, x, y, 1, 1.08, 0.34, head).rotation.z = 1.57;
				disk(c, 0, y, 1, 1, 2.2, head).rotation.z = 1.57;
				box(white, 0, y, 2, 0.25, 0.7, 0.1, head);
			}
		}
		const [reach, rate, power] = t.tiers;
		const [a, b, d] = accents;
		// A scanner or recovery dish grows behind the turret.
		if (reach) {
			const r = 0.59 + 0.12 * reach;
			box(ink, -1.7, 0, 2.1, 1.9, 1, 1, head);
			disk(a, -2, 0, 2.87, r, 0.58, head);
			disk(ink, -2, 0, 3.2, r * 0.7, 0.22, head);
			if (reach >= 2) disk(white, -2, 0, 3.42, 0.27, 0.32, head);
			if (reach >= 3)
				for (const s of [-1, 1])
					box(a, -1.9, s * 1.16, 2.55, 0.47, 1.1, 0.45, head).rotation.y =
						s * 0.52;
			if (reach >= 4) box(white, -2.75, 0, 3.1, 0.45, 2.45, 0.38, head);
			if (reach === 5)
				for (const s of [-1, 1])
					box(gold, -2.7, s * 1.28, 3.1, 1.35, 0.5, 0.52, head);
		}
		// Auxiliary feeds, diode banks, jet pods or lab flasks.
		if (rate)
			for (const s of [-1, 1]) {
				const y = s * (1.48 + rate * 0.08);
				box(ink, 0.25, y, 1.08, 2.25, 0.83, 1.16, head);
				box(b, 0.25, y, 1.74, 1.96, 0.65, 0.31, head);
				if (rate >= 2)
					disk(
						t.k === 3 ? b : white,
						1.24,
						y,
						1.36,
						0.49,
						1.46,
						head,
						10,
					).rotation.z = t.k === 3 ? 0 : Math.PI / 2;
				if (rate >= 3)
					disk(b, 1.96, y, 1.36, 0.39, 0.65, head, 10).rotation.z = Math.PI / 2;
				if (rate >= 4) box(c, -0.7, y, 2.14, 0.8, 1.03, 0.78, head);
				if (rate === 5)
					disk(gold, 2.45, y, 1.36, 0.54, 0.54, head, 10).rotation.z =
						Math.PI / 2;
			}
		// Impact sleeve, heater, solvent reservoir or freight crate.
		if (power) {
			if (t.k < 2) {
				const x = 2.22 + power * 0.11;
				disk(d, x, 0, 0.65, 0.76 + power * 0.09, 1.3, head, 12).rotation.z =
					Math.PI / 2;
				disk(
					ink,
					x + 0.79,
					0,
					0.65,
					0.69 + power * 0.085,
					0.36,
					head,
					12,
				).rotation.z = Math.PI / 2;
				if (power >= 2)
					disk(
						t.k === 1 ? "ff3915" : white,
						x + 1.12,
						0,
						0.65,
						0.6,
						0.43,
						head,
						12,
					).rotation.z = Math.PI / 2;
			} else {
				box(d, 1.55, 0, 2, 1.3, 1.45 + 0.3 * power, 1.6, head);
				if (power >= 2)
					box(white, 1.55, 0, 2.87, 0.4, 1.45 + 0.3 * power, 0.22, head);
			}
			if (power >= 3)
				for (const s of [-1, 1]) {
					box(d, 0.1, 1.38 * s, 2.32, 1.65, 0.6, 0.74, head);
					if (power >= 4) box(ink, 0.1, 1.38 * s, 2.78, 0.6, 0.64, 0.28, head);
					if (power === 5) box(gold, 1.2, s * 1.45, 2.5, 1, 1, 0.9, head);
				}
		}
		if (t.tiers.includes(5)) {
			disk(gold, 0, 0, 0.81, 2.32, 0.12, p);
			head.scaling.setAll(1.12);
		}
		if (t.id > 0)
			for (const m of p.getChildMeshes()) {
				if (!(m instanceof Mesh) || !m.material || m.material.alpha < 1)
					continue;
				const size = m.getBoundingInfo().boundingBox.extendSize;
				const key = [
					m.material.name,
					m.getTotalVertices(),
					size.x,
					size.y,
					size.z,
				].join("/");
				let base = templates.get(key);
				if (!base) {
					base = m.clone("template", null, true);
					base.parent = null;
					base.isVisible = false;
					templates.set(key, base);
				}
				const part = base.createInstance("machine");
				part.parent = m.parent;
				part.position.copyFrom(m.position);
				part.rotation.copyFrom(m.rotation);
				m.dispose();
			}
		return { p, head, key: [t.k, ...t.tiers].join() };
	}
	const units = new Map<number, ReturnType<typeof make>>();
	const gx = box("f7ffac.6", 0, 0, 0.55, 0.065, 74, 0.05),
		gy = box("f7ffac.6", 0, 0, 0.55, 120, 0.065, 0.05);
	let sample: ReturnType<typeof make> | undefined,
		kind = -1;
	function placement(t: Tower | undefined, ts: Tower[]) {
		if (t && kind !== t.k) {
			sample?.p.dispose();
			kind = t.k;
			sample = make(t);
			for (const m of sample.p.getChildMeshes()) m.visibility = 0.5;
		}
		sample?.p.setEnabled(!!t);
		gx.setEnabled(!!t && ts.some((q) => Math.abs(q.x - t.x) < 0.45));
		gy.setEnabled(!!t && ts.some((q) => Math.abs(q.y - t.y) < 0.45));
		if (t && sample) {
			sample.p.position.set(t.x, 0.2, -t.y);
			gx.position.set(t.x, 0.55, -37);
			gy.position.set(60, 0.55, -t.y);
		}
	}
	const nozzles = new Map<number, ReturnType<typeof group>>();
	function print(t: Tower, u: ReturnType<typeof make>) {
		const f = Math.floor(28 * (1 - t.left / (t.duration || 1))) / 28;
		if (t.path < 0) u.p.scaling.y = 0.03 + 0.97 * f;
		let n = nozzles.get(t.id);
		if (!t.left) {
			if (n) {
				n.dispose();
				nozzles.delete(t.id);
			}
			return;
		}
		if (!n) {
			n = group();
			nozzles.set(t.id, n);
			box(ink, 0, 0, 4, 2.5, 2.5, 3, n);
			box(colors[0], 0, 0, 4, 2.8, 2.8, 2, n);
			disk(gold, 0, 0, 2, 0.65, 1, n);
			disk("ffe734", 0, 0, 0.8, 0.14, 1.6, n);
			box(ink, 0, 0, 10, 1, 1, 10, n);
			box(metal, 0, 0, 15, 1.4, 1.4, 1, n);
		}
		n.position.set(
			t.x + (prefs.motion ? 0 : 1.1 * Math.sin(36 * f)),
			t.path < 0 ? f * 3.7 : 4,
			-t.y + (prefs.motion ? 0 : 1.1 * Math.cos(24 * f)),
		);
	}
	const radius = disk("8fecff.23", 0, 0, 0.42, 1, 0.04),
		foot = disk("90ff74.55", 0, 0, 0.48, 2.44, 0.05);
	function draw(ts: Tower[], preview?: Tower, ok = true, ghost = false) {
		placement(ghost ? preview : undefined, ts);
		for (const [id, u] of units)
			if (!ts.some((t) => t.id === id)) {
				nozzles.get(id)?.dispose();
				nozzles.delete(id);
				u.p.dispose();
				units.delete(id);
			}
		for (const t of ts) {
			let u = units.get(t.id);
			if (u && u.key !== [t.k, ...t.tiers].join()) {
				u.p.dispose();
				u = undefined;
			}
			if (!u) {
				u = make(t);
				units.set(t.id, u);
			}
			print(t, u);
			u.head.rotation.y = t.aim;
		}
		radius.setEnabled(!!preview);
		foot.setEnabled(!!preview && ghost);
		if (preview) {
			const t = preview;
			radius.position.set(t.x, 0.42, -t.y);
			radius.scaling.set(range(t), 1, range(t));
			foot.position.set(t.x, 0.5, -t.y);
			foot.material = w.mat(ok ? "90ff74.55" : "ff2323.8");
		}
	}
	return draw;
}
