import { milestones } from "./catalog";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { models } from "./models";
import { art } from "./art";
import { tower } from "./towers";

// Reuse one offscreen camera. Only render combinations the player has seen.
export function portraits() {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 176;
	const engine = new Engine(canvas, true, {
		preserveDrawingBuffer: true,
		alpha: true,
	});
	engine.setSize(176, 176);
	const scene = new Scene(engine),
		world = art(scene, true),
		show = models(world),
		cam = world.cam;
	scene.clearColor.set(0, 0, 0, 0);
	cam.position.set(10, 11, -16);
	cam.setTarget(new Vector3(0.25, 1.95, 0));
	const cache = new Map<string, string>();
	let busy = false;
	async function refresh() {
		if (busy) return;
		busy = true;
		try {
			for (const img of document.querySelectorAll<HTMLImageElement>(
				"img[data-model]",
			)) {
				const key = img.dataset.model;
				if (!key || img.dataset.loaded === key) continue;
				let url = cache.get(key);
				if (!url) {
					const [k, x, y, z, level = 1] = key.split(",").map(Number),
						tiers = [x, y, z];
					const span =
						k >= 12 && k <= 14 ? 5.2 : tiers.some((n) => n >= 3) ? 4.85 : 3.65;
					cam.orthoTop = cam.orthoRight = span;
					cam.orthoLeft = cam.orthoBottom = -span;
					show([
						{
							...tower({ x: 0, y: 0 }, k, 1),
							tiers,
							xp: k === 13 ? (milestones[level - 1] ?? 0) : (level - 1) * 4,
						},
					]);
					if (!scene.isReady()) await scene.whenReadyAsync();
					scene.render();
					url = canvas.toDataURL();
					cache.set(key, url);
				}
				img.src = url;
				img.dataset.loaded = key;
			}
		} finally {
			busy = false;
			if (document.querySelector("img[data-model]:not([data-loaded])"))
				requestAnimationFrame(refresh);
		}
	}
	const observer = new MutationObserver(() => {
		void refresh();
	});
	observer.observe(document.body, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ["data-model"],
	});
	void refresh();
}
