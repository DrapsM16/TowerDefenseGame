import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { prefs, sound } from "./audio";
import type { art } from "./art";
import type { Game } from "./sim";
import type { Point } from "./map";

type Curl = Point & { n: number };
export function pickups(w: ReturnType<typeof art>, canvas: HTMLCanvasElement) {
	const scene = w.cam.getScene();
	function make(c: Curl, g: Game, id: number) {
		const p = w.group();
		const path = Array.from({ length: 66 }, (_, i) => {
			const a = i * 0.32,
				r = 1.07 - i * 0.014;
			return new Vector3(
				Math.sin(a) * r + Math.max(0, i - 59) * 0.12,
				0.21 + i * 0.023 + Math.sin(a * 3) * 0.1,
				Math.cos(a) * r,
			);
		});
		const col = ["ff4291", "ffe343", "21fff2", "b690ff"][
			Math.floor(c.x * 113) % 4
		];
		w.part(
			MeshBuilder.CreateTube(
				"filament",
				{ path, radius: 0.19, tessellation: 7, cap: 3 },
				scene,
			),
			col,
			0,
			0,
			0,
			p,
		);
		w.disk("11263a.55", 0, 0, 0.04, 1.2, 0.06, p);
		const node = document.createElement("button");
		node.className = "poop";
		const collect = () => {
			if (g.collect(id, c)) sound("done");
		};
		node.onclick = collect;
		node.onpointermove = (e) => {
			if (e.pointerType !== "mouse") return;
			for (const item of items.values()) {
				if (item.node.hidden) continue;
				const r = item.node.getBoundingClientRect();
				if (
					Math.hypot(
						e.clientX - r.x - r.width / 2,
						e.clientY - r.y - r.height / 2,
					) <=
					Math.max(r.width, r.height) * 0.62
				)
					item.collect();
			}
		};
		document.getElementById("hud")?.prepend(node);
		return { p, node, collect, born: performance.now() };
	}
	const items = new Map<Curl, ReturnType<typeof make>>();
	const payouts = new Map<
		number,
		{ node: HTMLSpanElement; point: Point; grams: number; born: number }
	>();
	function income(chute: Point & { id: number }, grams: number) {
		const born = performance.now();
		let item = payouts.get(chute.id);
		if (!item) {
			const node = document.createElement("span");
			node.className = "chuteIncome";
			document.getElementById("hud")?.prepend(node);
			item = { node, point: chute, grams: 0, born };
			payouts.set(chute.id, item);
		}
		item.grams = grams + (born - item.born < 200 ? item.grams : 0);
		item.born = born;
		item.node.textContent = "+" + item.grams.toLocaleString("en-CA") + " g";
	}
	function clear() {
		for (const { node } of payouts.values()) node.remove();
		payouts.clear();
		for (const { node, p } of items.values()) {
			node.remove();
			p.dispose();
		}
		items.clear();
	}
	scene.onDisposeObservable.add(clear);
	return (g: Game) => {
		const live = new Set<Curl>(),
			now = performance.now();
		g.onIncome = income;
		for (const [id, { node, point, born }] of payouts) {
			const age = (now - born) / 1350;
			if (age >= 1 || !g.fixtures.some((f) => f === point)) {
				node.remove();
				payouts.delete(id);
				continue;
			}
			const pos = Vector3.Project(
				new Vector3(point.x, 4, -point.y),
				Matrix.Identity(),
				w.cam.getTransformationMatrix(),
				w.cam.viewport.toGlobal(canvas.clientWidth, canvas.clientHeight),
			);
			node.style.left = pos.x + "px";
			node.style.top =
				Math.max(70, pos.y - 15 - (prefs.motion ? 0 : age * 27)) + "px";
			node.style.opacity = String(Math.min(1, (1 - age) * 3));
		}
		for (const t of g.towers) {
			const b = g.bins[t.id];
			if (!b?.count || g.status || t.k !== 3) continue;
			b.curls ??= [{ x: t.x, y: t.y + 4, n: b.count }];
			for (const c of b.curls) {
				live.add(c);
				let item = items.get(c);
				if (!item) {
					item = make(c, g, t.id);
					items.set(c, item);
				}
				const { p, node, born } = item;
				const f = prefs.motion ? 1 : Math.min(1, (now - born) / 480);
				p.position.set(
					t.x + (c.x - t.x) * f,
					0.4 + 3.5 * (1 - f) + 13 * f * (1 - f),
					-t.y - (c.y - t.y) * f,
				);
				p.rotation.y = 6 * f;
				p.scaling.setAll(1 + Math.min(0.45, Math.log2(c.n) * 0.09));
				const pos = Vector3.Project(
					p.position,
					Matrix.Identity(),
					w.cam.getTransformationMatrix(),
					w.cam.viewport.toGlobal(canvas.clientWidth, canvas.clientHeight),
				);
				node.hidden =
					f < 1 ||
					pos.x < 0 ||
					pos.y < 0 ||
					pos.x > canvas.clientWidth ||
					pos.y > canvas.clientHeight;
				node.style.left = `${pos.x}px`;
				node.style.top = `${pos.y - 6}px`;
				const label = `${c.n * 20} g`;
				if (node.textContent !== label) node.textContent = label;
			}
		}
		for (const [c, { p, node }] of items)
			if (!live.has(c)) {
				node.remove();
				p.dispose();
				items.delete(c);
			}
	};
}
