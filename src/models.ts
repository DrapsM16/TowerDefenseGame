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
		} else {
			for (const y of [-0.95, 0.95]) {
				for (const x of [-1.19, 1.19])
					disk(ink, x, y, 1, 1.08, 0.34, head).rotation.z = 1.57;
				disk(c, 0, y, 1, 1, 2.2, head).rotation.z = 1.57;
				box(white, 0, y, 2, 0.25, 0.7, 0.1, head);
			}
		}
		for (let j = 0; j < 3; j++)
			for (let i = 0; i < t.tiers[j]; i++) {
				const a = j * 2.09 + i * 0.32;
				box(
					i === 4 ? gold : [white, metal, c][j],
					1.85 * Math.sin(a),
					1.85 * Math.cos(a),
					1.5 + i * 0.2,
					0.46,
					0.46,
					1 + i * 0.4,
					head,
				);
			}
		if (t.tiers.includes(5)) {
			const cap = t.tiers.indexOf(5);
			if (cap === 0) {
				disk(ink, -1.4, 0, 2.2, 0.65, 0.9, head);
				disk(gold, -1.4, 0, 2.72, 0.52, 0.19, head);
			} else if (cap === 2) {
				for (const s of [-1, 1])
					box(gold, 0, 1.48 * s, 1.3, 3.3, 0.56, 1.5, head);
			} else {
				for (const s of [-1, 1])
					disk(metal, -1.4, s * 1.2, 1.95, 0.62, 1.3, head);
			}
			disk(gold, 0, 0, 0.81, 2.26, 0.12, p);
			head.scaling.setAll(1.18);
			if (t.tiers[1] === 5 && t.k < 2)
				for (const s of [-1, 1])
					box(c, 1.65, s * 1.15, 0.9, 2.3, 0.55, 0.6, head);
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
		return { p, head, key: t.tiers.join() };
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
			if (u && u.key !== t.tiers.join()) {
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
