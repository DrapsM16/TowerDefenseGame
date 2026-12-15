import type { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { art } from "./art";
import { prefs } from "./audio";

export const stations = [
	{ id: "library", label: "Blueprints", color: "47cbff" },
	{ id: "newGame", label: "Play", color: "ff9925" },
	{ id: "store", label: "Abilities", color: "ff679a" },
	{ id: "workshop", label: "Settings", color: "b091ff" },
];
export function workshop(engine: Engine) {
	const scene = new Scene(engine),
		{ cam, box, disk, group } = art(scene, true, 0, false);
	const navy = "142637",
		steel = "46617a",
		rubber = "22394b",
		white = "f5f1da",
		light = "95b5c5",
		cyan = "56ffe4",
		yellow = "ffc544";
	const tau = 2 * Math.PI;
	// The perimeter stays clear of the interactive build pads.
	box("203d50", 0, 0, -0.4, 180, 180, 0.5);
	for (let x = -8; x <= 8; x++)
		for (let y = -6; y <= 6; y++) {
			box(
				["315669", "345b6d", "34586b"][Math.abs(x * 13 + y * 7) % 3],
				x * 6,
				y * 6,
				-0.17,
				5.94,
				5.94,
				0.34,
			);
			disk(
				"223f53",
				x * 6 - 2.64,
				y * 6 - 2.64,
				0.008,
				0.085,
				0.02,
				undefined,
				6,
			);
		}
	for (const y of [-7.6, 16.4]) {
		box(navy, 0, y, 0.2, 116, 4.45, 0.5);
		for (const s of [-1, 1]) {
			box(steel, 0, y + s * 2.04, 0.56, 116, 0.26, 0.27);
			box("698593", 0, y + s * 2, 0.75, 116, 0.13, 0.12);
		}
		for (let x = -56; x <= 56; x += 2)
			box("284054", x, y, 0.47, 1.94, 3.61, 0.22);
	}
	for (const side of [-1, 1]) {
		for (const x of [20.7, 21.6, 22.5]) {
			box(navy, side * x, 3, 0.3, 0.87, 19, 0.65);
			box(x === 21.6 ? "bc7441" : steel, side * x, 3, 0.75, 0.55, 19, 0.37);
		}
		for (let y = -5; y <= 12; y += 4)
			box(rubber, side * 21.6, y, 0.9, 3.4, 0.48, 0.85);
		for (let x = 8; x < 35; x += 5.8) {
			const xx = side * x;
			box(rubber, xx, -15, 2, 5.55, 8, 4);
			box(steel, xx, -15, 4, 5.15, 7.56, 0.55);
			disk(navy, xx, -14, 4.35, 2.15, 0.36);
			disk("63869b", xx, -14, 4.6, 1.86, 0.22);
			for (let i = 0; i < 5; i++)
				box(navy, xx, -15.2 + i * 0.6, 4.8, 2.98, 0.31, 0.19);
			box(cyan, xx, -10.92, 2.7, 2.83, 0.12, 0.21);
		}
		for (let x = 5; x < 28; x += 5) {
			const xx = x * side;
			disk(navy, xx, 22, 1, 2.3, 0.6);
			disk(
				["b84b4e", "408d80", "426a97", "b48b39"][(x / 5) % 4],
				xx,
				22,
				2.12,
				1.97,
				2.02,
			);
			disk(rubber, xx, 22, 3.3, 2.3, 0.53);
			disk(navy, xx, 22, 3.61, 0.91, 0.1);
		}
	}
	// Batch all static floor parts before adding independently animated units.
	const floor = scene.meshes.slice() as Mesh[];
	for (const material of new Set(floor.map((m) => m.material))) {
		const parts = floor.filter((m) => m.material === material);
		if (parts.length > 1) Mesh.MergeMeshes(parts, true, true);
	}
	const parcels = Array.from({ length: 16 }, (_, i) => {
		const p = group();
		box("b77845", 0, 0, 1.46, 2.52, 2.34, 1.7, p);
		box("e4ac60", 0, 0, 2.36, 2.62, 2.44, 0.22, p);
		box("ffe0ac", 0, 0, 2.49, 0.49, 2.45, 0.06, p);
		box("d6b282", 0, 1.19, 1.45, 0.47, 0.08, 1.74, p);
		box(white, 0.73, 0.38, 2.5, 0.66, 0.84, 0.05, p);
		p.rotation.y = (i % 3) * 0.063;
		return p;
	});
	const units = stations.map(({ id, color }, i) => {
		const pad = group(),
			body = group(),
			head = group(),
			arm = group(),
			wheel = group();
		body.parent = pad;
		head.parent = body;
		arm.parent = body;
		wheel.parent = body;
		const big = i === 1,
			r = big ? 4.13 : 3.5;
		disk("081c2b.42", 0.35, 0.47, 0.03, r + 0.33, 0.04, pad, 32);
		disk(navy, 0, 0, 0.31, r, 0.59, pad, 16);
		disk(color, 0, 0, 0.65, r - 0.08, 0.19, pad, 16);
		disk(steel, 0, 0, 0.84, r - 0.09, 0.22, pad, 16);
		disk(rubber, 0, 0, 0.98, r - 0.46, 0.11, pad, 16);
		for (let j = 0; j < 16; j++) {
			const a = (j * tau) / 16;
			box(
				j % 4 === 0 ? white : color,
				(r - 0.32) * Math.cos(a),
				(r - 0.32) * Math.sin(a),
				0.984,
				0.29,
				0.67,
				0.085,
				pad,
			).rotation.y = a;
		}
		body.position.y = 1.04;
		if (i === 0) {
			// Drafting terminal with a swept scan line, engineering grid and spool handles.
			box(navy, 0, 0, 0.65, 4.6, 2.9, 1.3, body);
			box(color, 0, 0, 1.36, 4.94, 3.12, 0.36, body);
			head.position.y = 3.67;
			head.rotation.x = -0.32;
			box(navy, 0, 0, 0, 5.82, 0.89, 4.36, head);
			box(color, 0, 0.46, 0, 5.48, 0.12, 4.02, head);
			box("12509a", 0, 0.56, 0, 5.16, 0.14, 3.74, head);
			for (let j = -4; j <= 4; j++)
				box("287cc1", j * 0.55, 0.65, 0, 0.028, 0.08, 3.65, head);
			for (let j = -3; j <= 3; j++)
				box("287cc1", 0, 0.65, j * 0.5, 5.1, 0.08, 0.028, head);
			for (let j = 0; j < 6; j++) {
				const a = (tau * j) / 6;
				box(
					"bafcff",
					0.95 * Math.cos(a),
					0.74,
					0.95 * Math.sin(a),
					0.12,
					0.08,
					1.22,
					head,
				).rotation.z = a;
			}
			for (const s of [-1, 1]) {
				disk(white, s * 2.84, 0.24, 0, 0.29, 4.6, head);
				box(steel, s * 1.42, 1.44, 1.64, 1.8, 0.97, 0.23, body);
			}
			arm.parent = head;
			box(cyan, 0, 0.82, 0, 4.91, 0.08, 0.085, arm);
		} else if (i === 2) {
			// Twin rows of boxed powers with a turning capsule feed and output slot.
			box(navy, 0, 0, 2.57, 4.66, 3.52, 5.13, body);
			box(color, 0, 0, 5.17, 4.92, 3.72, 0.67, body);
			for (const s of [-1, 1])
				box(color, s * 2.14, 1.73, 3, 0.4, 0.42, 3.91, body);
			box("234458", 0, 1.79, 3.4, 3.8, 0.16, 2.83, body);
			for (let row = 0; row < 2; row++) {
				for (let j = 0; j < 3; j++) {
					const x = (j - 1) * 1.12,
						z = 2.86 + row * 1.27;
					disk(
						[cyan, yellow, "b186ff", "ff7393", "7fe8ff", "aaff81"][j + row * 3],
						x,
						1.98,
						z,
						0.35,
						0.62,
						body,
						8,
					);
					disk(white, x, 1.98, z + 0.37, 0.26, 0.16, body, 8);
				}
				box(light, 0, 2, 2.37 + row * 1.25, 3.79, 0.68, 0.13, body);
			}
			box(color, 0, 1.82, 1.18, 4.64, 0.44, 1.68, body);
			box(navy, -0.48, 2.09, 1.16, 2.46, 0.16, 0.7, body);
			box(yellow, 1.4, 2.09, 1.18, 0.62, 0.23, 0.63, body);
			wheel.position.y = 5.58;
			disk(navy, 0, 0, 0.1, 1.27, 0.22, wheel);
			for (let j = 0; j < 3; j++)
				box(white, 0, 0, 0.28, 1.98, 0.38, 0.14, wheel).rotation.y =
					(j * Math.PI) / 3;
		} else {
			// Print foreman and service bot. Independent visor, antenna, glove and drive.
			const scale = big ? 1 : 0.77;
			body.scaling.setAll(scale);
			for (const s of [-1, 1]) {
				box(navy, s * 1.24, 0, 0.72, 1.65, 2.97, 1.43, body);
				for (let j = -1; j <= 1; j++)
					box(steel, s * 1.24, j * 0.98, 0.65, 1.76, 0.62, 1.29, body);
				box(color, s * 1.24, 0.28, 1.33, 1.73, 2.63, 0.48, body);
			}
			box(color, 0, 0, 2.4, 3.81, 2.89, 2.32, body);
			box(white, 0, 1.46, 2.27, 2.54, 0.23, 1.28, body);
			box(navy, 0, 1.62, 2.32, 2.1, 0.2, 0.79, body);
			for (let j = -1; j <= 1; j++)
				box(j ? cyan : yellow, j * 0.53, 1.76, 2.33, 0.31, 0.13, 0.4, body);
			head.position.y = 5.06;
			box(color, 0, 0, 0, 4.83, 3.38, 2.95, head);
			box(white, 0, 0, 1.38, 4.34, 3, 0.43, head);
			box(navy, 0, 1.45, -0.1, 4.41, 0.89, 2.36, head);
			for (const s of [-1, 1]) {
				box(cyan, s * 0.97, 1.94, 0.02, 0.47, 0.16, 0.93, head);
				disk(steel, s * 2.44, 0, 0, 0.77, 0.52, head, 10).rotation.z =
					Math.PI / 2;
				disk(white, s * 2.76, 0, 0, 0.49, 0.23, head, 10).rotation.z =
					Math.PI / 2;
			}
			box(cyan, 0, 1.95, -0.51, 0.79, 0.16, 0.16, head);
			box(navy, -1.19, 0, 1.98, 0.16, 0.16, 1.15, head);
			disk(yellow, -1.19, 0, 2.61, 0.35, 0.56, head, 8);
			box(steel, -2.36, 0, 2.32, 0.95, 1.22, 1.47, body);
			box(white, -2.64, 0.4, 1.77, 1.26, 1.56, 1.11, body);
			arm.position.set(2.04, 2.38, 0);
			box(steel, 0.73, 0, 0.12, 1.52, 1, 1, arm);
			box(white, 1.54, 0, 0.84, 1.26, 1.55, 1.82, arm);
			if (big) {
				for (let n = 0; n < 3; n++)
					box(color, 1.5 + (n - 1) * 0.49, 0, 2, 0.36, 1, 1.07, arm);
			} else {
				wheel.position.set(0, 6.85, 0);
				disk(navy, 0, 0, 0, 1.13, 0.49, wheel, 12);
				for (let j = 0; j < 4; j++)
					box(light, 0, 0, 0.22, 2.82, 0.47, 0.34, wheel).rotation.y =
						(j * Math.PI) / 4;
				disk(color, 0, 0, 0.52, 0.67, 0.28, wheel, 8);
				box(light, 1.56, 0, 2, 0.66, 0.56, 3, arm);
				for (const s of [-1, 1])
					box(
						white,
						1.56 + s * 0.64,
						0,
						3.5,
						0.51,
						0.72,
						1.25,
						arm,
					).rotation.z = -s * 0.38;
			}
		}
		return { id, pad, body, head, arm, wheel };
	});
	let time = 0,
		orbit = 0;
	return {
		dispose: () => scene.dispose(),
		frame: () => {
			const width = innerWidth,
				height = innerHeight,
				aspect = width / height,
				compact = aspect < 1.15;
			const dt = Math.min(0.06, engine.getDeltaTime() / 1000);
			if (!prefs.motion) {
				time += dt;
				if (
					!document.querySelector(
						".stations button:is(:hover,:focus-visible,:active)",
					)
				)
					orbit += dt;
			}
			const t = prefs.motion ? 0 : time,
				theta = prefs.motion
					? 0
					: (compact ? 0.074 : 0.16) * Math.sin(orbit * 0.25);
			const half = compact
				? Math.max(20, 11.2 / aspect)
				: Math.max(12.4, 21.6 / aspect);
			cam.orthoTop = half;
			cam.orthoBottom = -half;
			cam.orthoRight = half * aspect;
			cam.orthoLeft = -cam.orthoRight;
			cam.position.set(
				80 * Math.sin(theta),
				compact ? 78 : 59,
				-80 * Math.cos(theta),
			);
			cam.setTarget(Vector3.Zero());
			const scale = height / (2 * half);
			parcels.forEach((p, j) => {
				const row = j % 2;
				p.position.set(
					(((Math.floor(j / 2) * 13 + t * 2.65) % 104) - 52) * (row ? -1 : 1),
					0,
					row ? -16.4 : 7.6,
				);
			});
			scene.updateTransformMatrix(true);
			for (const [i, { id, pad, body, head, arm, wheel }] of units.entries()) {
				const button = document.getElementById(id);
				if (!button) continue;
				const over = button.matches(":hover,:focus-visible");
				pad.position.x = compact ? (i % 2 ? 5.15 : -5.15) : (i - 1.5) * 10.05;
				pad.position.z = compact
					? i < 2
						? Math.min(6, 3.65 + Math.max(0, half - 20) * 0.6)
						: -10.8
					: -(i === 1 ? 5.15 : 4.2);
				body.position.y = 1.04 + (over ? 0.4 : 0);
				body.rotation.y = (compact ? (i % 2 ? 1 : -1) : i - 1.5) * 0.21;
				if (i === 0) arm.position.y = 1.46 * Math.sin(t * 1.6);
				else if (i === 2) wheel.rotation.y = t;
				else {
					wheel.rotation.y = -t * 0.8;
					head.rotation.y = 0.16 * Math.sin(t * 1.48 + i);
					head.position.y = 5.06 + 0.12 * Math.sin(2 * t);
					arm.rotation.z = 0.35 * Math.sin(t * (over ? 6 : 2.4)) - 0.15;
				}
				const pos = Vector3.Project(
					pad.position,
					Matrix.Identity(),
					cam.getTransformationMatrix(),
					cam.viewport.toGlobal(width, height),
				);
				button.style.left = `${Math.round(pos.x)}px`;
				button.style.top = `${Math.round(pos.y)}px`;
				button.style.width = `${Math.round(9.4 * scale)}px`;
				button.style.height = `${Math.round((i === 1 ? 10 : 8.8) * scale)}px`;
			}
			scene.render();
		},
	};
}
