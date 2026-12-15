import { rack } from "./rack";
import { capability } from "./paths";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { art } from "./art";
import { models } from "./models";
import { foes } from "./foes";
import { Game } from "./sim";
import { names, tower, type Tower, spec } from "./towers";
import { paths, unlock, details } from "./paths";
import { badge } from "./badges";
import { prefs, sound, machineSound } from "./audio";
const dialog = document.createElement("dialog");
dialog.id = "blueprints";
document.body.append(dialog);
const stage = document.createElement("canvas");
stage.width = 480;
stage.height = 260;
export function reading() {
	return dialog.open;
}
function preview() {
	const engine = new Engine(stage, true),
		scene = new Scene(engine),
		w = art(scene, true),
		show = models(w),
		targets = foes(w);
	w.cam.orthoLeft = -8;
	w.cam.orthoRight = 8;
	w.cam.orthoTop = 4.35;
	w.cam.orthoBottom = -4.35;
	const sim = new Game();
	w.disk("243e60", -3, 0, 0.01, 3.8, 0.08);
	w.box("355779", 4.5, 0, 0.08, 3.5, 10, 0.2);
	const e = sim.spawn(2);
	e.x = 4.5;
	e.y = 0;
	let current = tower({ x: -3, y: 0 }, 0, 1),
		stamp = 0;
	engine.runRenderLoop(() => {
		if (!dialog.open || !stage.isConnected) return;
		const sec = prefs.motion ? 0 : (performance.now() - stamp) / 1000;
		w.cam.position.set(0, 12, -16);
		w.cam.setTarget(new Vector3(0, 1.5, 0));
		current.aim = sec % 4 < 2 ? Math.PI * sec : 0;
		sim.tick = Math.floor(sec * 30);
		const v = sim.tick % Math.min(25, spec(current).period);
		sim.fx =
			current.k === 9 ||
			current.k === 3 ||
			current.k === 7 ||
			(sec % 4 < 2 && !prefs.motion) ||
			v > 5
				? []
				: [
						{
							a: { x: -3, y: 0 },
							b: { x: 4.5, y: 0 },
							k: current.k,
							life: prefs.motion ? 3 : 6 - v,
							tiers: current.tiers,
							lane: 1,
						},
					];
		e.clear =
			current.k === 9 ||
			current.k === 5 ||
			current.k === 3 ||
			(current.k !== 7 && current.tiers[0] >= 2);
		e.scan = e.clear && (current.k !== 3 || current.tiers[1] >= 1) ? 90 : 0;
		e.full =
			current.k !== 9 && current.k !== 7 && current.k !== 3 && current.tiers[2]
				? 10
				: 0;
		e.armor = e.full * (prefs.motion ? 0.6 : 1 - (sec % 2) / 2);
		show([current]);
		targets(sim);
		scene.render();
	});
	return (t: Tower) => {
		current = { ...t, x: -3, y: 0, id: 1, left: 0, duration: 0, path: -1 };
		stamp = performance.now();
	};
}
let render: ReturnType<typeof preview> | undefined;
function sample(t: Tower, p: number, n: number) {
	const tiers = [0, 0, 0];
	tiers[p] = n;
	return { ...t, tiers };
}
export function description(t: Tower, p: number, tier: number) {
	const before = { ...t, tiers: t.tiers.slice() };
	before.tiers[p] = tier - 1;
	const after = { ...before, tiers: before.tiers.slice() };
	after.tiers[p] = tier;
	const a = spec(before),
		b = spec(after);
	return [
		details(before, p),
		capability(after),
		...Object.entries(a).flatMap(([key, x]) => {
			const y = b[key as keyof typeof b];
			if (x === y || t.k === 9 || (t.k === 3 && key === "period")) return [];
			return key === "period"
				? [`${(30 / x).toFixed(2)} → ${(30 / y).toFixed(2)}/s`]
				: [`${key} ${x} → ${y}`];
		}),
	].join(" • ");
}
export function research(
	g: Game,
	selected: Tower | undefined,
	saveNow: () => void,
	start = 0,
) {
	if (dialog.open) return;
	const paused = g.paused;
	g.paused = true;
	dialog.onclose = () => {
		g.paused = paused;
	};
	dialog.showModal();
	let pinned = false;
	let k = selected?.k ?? 0,
		p = start,
		n = Math.min(5, g.plans[k][p] + 1);
	const get = (id: string) =>
		dialog.querySelector(`#${id}`) as HTMLButtonElement;
	function catalog() {
		dialog.innerHTML = `<div class="bpHead"><h2>Blueprints</h2><button id="return">Close ×</button></div><div id="catalog">${rack(g)}</div>`;
		get("return").onclick = () => dialog.close();
		names.forEach((_, i) => {
			if (!get(`tab${i}`)) return;
			get(`tab${i}`).onclick = () => {
				k = i;
				p = 0;
				pinned = false;
				n = Math.min(5, g.plans[k][0] + 1);
				draw();
			};
		});
		dialog.scrollTop = 0;
	}
	function draw() {
		const plan = g.plans[k],
			count = plan.reduce((a, b) => a + b, 0);
		dialog.innerHTML =
			`<div class="bpHead"><button id="allTowers">‹ Towers</button><img alt="" data-model="${k},0,0,0"><h2>${names[k]}</h2><button id="return">Close ×</button></div><p><strong>` +
			Math.floor(g.xp[k]) +
			" XP</strong> · " +
			Math.floor(g.lifetime[k]) +
			" lifetime · " +
			count +
			'/15 researched · Click to pin · Double-click to research</p><section><div id="grid"></div><div><div id="stage"></div><p id="info"></p><button id="learn"></button></div></section>';
		get("stage").append(stage);
		render ??= preview();
		get("return").onclick = () => dialog.close();
		get("allTowers").onclick = catalog;
		dialog.scrollTop = 0;
		const base = tower({ x: 0, y: 0 }, k, 1);
		function choose(i: number, t: number) {
			p = i;
			n = t;
			const before = sample(base, p, n - 1),
				done = plan[p] >= n,
				price = unlock[n - 1],
				learn = get("learn");
			for (const b of dialog.querySelectorAll("#grid button"))
				b.classList.toggle("chosen", b.id === `bp${p}${n}`);
			render?.(sample(base, p, n));
			get("info").innerHTML =
				"<strong>T" +
				n +
				" · " +
				paths[k][p][n - 1] +
				" · " +
				g.price(before, p) +
				" g</strong><br>" +
				description(before, p, n);
			learn.disabled = g.sandbox || plan[p] !== n - 1 || g.xp[k] < price;
			learn.textContent = done
				? "Researched"
				: g.sandbox
					? "Sandbox"
					: plan[p] < n - 1
						? `Research tier ${n - 1} first`
						: `Research · ${price} XP`;
		}
		paths[k].forEach((row, i) => {
			row.slice(0, 5).forEach((name, j) => {
				const t = j + 1,
					b = document.createElement("button");
				b.id = `bp${i}${t}`;
				b.dataset.head = name;
				b.dataset.tip = description(sample(base, i, j), i, t);
				b.innerHTML =
					badge(k, i, t) +
					name +
					"<small>" +
					(plan[i] >= t ? "✓" : `${unlock[j]} XP`) +
					"</small>";
				b.classList.toggle("owned", plan[i] >= t);
				b.onfocus = b.onmouseenter = () => {
					if (!pinned) choose(i, t);
				};
				b.onclick = () => {
					machineSound(k, sample(base, i, t).tiers, true);
					pinned = true;
					choose(i, t);
				};
				b.ondblclick = () => {
					pinned = true;
					choose(i, t);
					get("learn").click();
				};
				get("grid").append(b);
			});
		});
		choose(p, n);
		get("learn").onclick = () => {
			if (g.research(k, p)) {
				saveNow();
				sound("done");
				draw();
				if (!prefs.motion)
					get(`bp${p}${n}`).animate(
						[{ transform: "scale(.85)" }, { transform: "scale(1)" }],
						280,
					);
			}
		};
	}
	if (selected) draw();
	else catalog();
}
