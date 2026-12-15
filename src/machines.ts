import { gold, white, metal, ink, type art } from "./art";
import type { Tower } from "./towers";
import type { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { prefs } from "./audio";
export function machine(
	w: ReturnType<typeof art>,
	head: TransformNode,
	t: Tower,
) {
	const { group, box, disk } = w,
		[a, b, c] = t.tiers;
	const joint = (x: number, y: number, z: number) => {
		const o = group(x, y, z);
		o.parent = head;
		return o;
	};
	const accent =
		t.k === 17
			? a >= 3
				? "ff6617"
				: b >= 3
					? "32edff"
					: c >= 3
						? "7ae633"
						: gold
			: t.k === 18
				? a >= 3
					? "28c5ff"
					: b >= 3
						? "ff7030"
						: c >= 3
							? "56da84"
							: "ffc435"
				: a >= 3
					? "ff7317"
					: b >= 3
						? "b385ff"
						: c >= 3
							? "df3947"
							: "ff6730";
	const arm = joint(0, 0, 0),
		rotor = joint(0, 0, 0),
		build = joint(0, 0, 0);
	const spool = (x: number, y: number, h: number, color: string, p = head) => {
		disk(color, x, y, h, 0.66, 0.56, p);
		for (const j of [-1, 1]) disk(ink, x, y, h + j * 0.32, 0.76, 0.09, p, 16);
		disk(color, x, y, h + 0.39, 0.48, 0.08, p);
		disk(metal, x, y, h + 0.45, 0.22, 0.08, p);
	};
	const peak = Math.max(a, b, c);
	if (t.k === 17) {
		box(ink, 0, 0, -0.17, 3.5, 3.25, 0.44, head);
		box(metal, 0, 0, 0.1, 2.9, 2.65, 0.14, head);
		for (const x of [-1.48, 1.48]) {
			box(accent, x, -0.84, 1.36, 0.36, 0.42, 3.2, head);
			box(white, x, -0.58, 1.47, 0.12, 0.12, 2.65, head);
			box(ink, x, 0, 0.48, 0.34, 2.9, 0.49, head);
			if (a >= 3) box(accent, x, 0, 1, 0.53, 2.5, 1.85, head);
			if (b >= 3) {
				disk(ink, x, 0.56, 1, 0.63, 0.35, head);
				disk(accent, x, 0.56, 1.23, 0.42, 0.12, head);
			}
			if (c >= 3)
				for (let i = 0; i < 5; i++)
					box(accent, x, -0.8 + i * 0.45, 0.9, 0.38, 0.2, 0.16, head);
		}
		box(ink, 0, -0.91, 3, 3.45, 0.46, 0.39, head);
		box(metal, 0, -0.54, 2.45, 3, 0.23, 0.19, head);
		spool(-0.93, -1, 3.45, accent);
		if (peak >= 4) spool(0.91, -1, 3.45, white);
		box(accent, 0, 0, 0, 0.78, 0.77, 0.71, arm);
		disk(gold, 0, 0, -0.47, 0.21, 0.34, arm);
		if (c >= 2) box(accent, 0.72, 0, 0, 0.46, 0.57, 0.64, arm);
		box(ink, 0, 1.55, 0.33, 1.38, 0.17, 0.72, head);
		box("55fff2", 0, 1.66, 0.37, 1.09, 0.06, 0.33, head);
		box(accent, 0, 0.4, 0.64, 1.18, 0.95, 1, build);
		box(ink, 0, 0.88, 0.75, 1.05, 0.15, 0.44, build);
		for (const i of [-1, 1])
			box("79ffff", i * 0.23, 0.98, 0.75, 0.17, 0.09, 0.25, build);
	} else if (t.k === 18) {
		box(accent, 0, 0, 0.05, 3.8, 2.2, 1.25, head);
		for (const x of [-1, 1]) {
			disk(accent, x * 1.82, 0, 0.04, 0.99, 1.21, head, 10);
			box(ink, -0.12, x * 1.11, 0.12, 3.7, 0.54, 0.72, head);
			for (let i = 0; i < 1 + b; i++)
				disk(
					b >= 3 ? "ffdc82" : white,
					-1.23 + i * 0.47,
					x * 1.14,
					0.57,
					0.18,
					0.23,
					head,
				);
			box(accent, -1.4, x * 1.43, 0.28, 1.5, 1.1, 0.21, head).rotation.y =
				x * 0.37;
		}
		box(ink, 0.22, 0, 0.89, 1.93, 1.53, 0.83, head);
		box("62ffff", 1.22, 0, 1, 0.15, 1.16, 0.39, head);
		disk(metal, -0.21, 0, 1.76, 0.2, 1.17, head);
		box(white, 0.09, 0, 2.36, 0.96, 0.38, 0.4, head);
		if (a >= 2) {
			disk("44ffff", 0, 0, 0, 0.8, 0.17, arm);
			box(ink, 0, 0, 0.15, 1.7, 0.17, 0.15, arm);
			arm.position.y = 2.75;
		}
		if (c >= 3) {
			disk(ink, -1.45, 0, 0.99, 0.86, 0.72, head);
			disk("ff5818", -1.45, 0, 1.4, 0.64, 0.18, head);
		}
		rotor.position.x = -2.94;
		for (const i of [0, 1, 2])
			box(metal, 0, 0, 0, 0.25, 2, 0.24, rotor).rotation.x = i * 1.047;
	} else {
		box(ink, -0.4, 0, 0.4, 2.9, 2.4, 1.8, head);
		box(accent, -0.4, 0, 0.65, 2.2, 2.53, 1.42, head);
		for (const y of [-1, 1]) {
			box(metal, 0.34, y * 1.17, 0.48, 2.3, 0.37, 0.77, head);
			for (let j = 0; j < 4; j++)
				box(ink, -0.45 + j * 0.32, y * 1.38, 0.61, 0.14, 0.12, 0.57, head);
			if (c >= 3)
				disk("ffbf71", 1.5, y * 0.95, 0.85, 0.26, 2.6, arm).rotation.z = 1.57;
		}
		for (let j = 0; j < 4; j++)
			disk(
				[ink, "ea923e", "ffcd5b", ink][j],
				1.17 + j * 0.47,
				0,
				0.67,
				(1 - j * 0.14) * (c ? 0.99 : 0.79),
				0.64,
				arm,
				10,
			).rotation.z = 1.57;
		rotor.position.set(-0.74, 1.58, 0);
		spool(0, 0, 0, accent, rotor);
		box(white, 0, 0.43, 0.52, 0.14, 0.52, 0.1, rotor);
		if (b >= 3)
			for (const i of [-1, 1])
				spool(-0.72, i * 1.25, 1.6, i === 1 ? "5cf081" : "59baff");
		if (a >= 3)
			for (let i = 0; i < 4; i++)
				disk(
					i % 2 ? "ff480e" : "ffca39",
					1.22 + i * 0.32,
					0,
					0.73,
					0.94,
					0.18,
					arm,
				).rotation.z = 1.57;
	}
	for (let i = 0; i < 3; i++)
		for (let j = 0; j < t.tiers[i]; j++)
			box(
				["ff934b", "53fafa", "9aff63"][i],
				-0.92 + j * 0.39,
				1.53,
				0.18 + i * 0.23,
				0.24,
				0.17,
				0.15,
				head,
			);
	if (peak === 5)
		for (const i of [-1, 1]) {
			box(ink, -1.65, i * 1.3, 2, 0.31, 0.31, 2.5, head);
			disk(accent, -1.65, i * 1.3, 3.4, 0.29, 0.4, head);
		}
	return (q: Tower) => {
		const f = prefs.motion ? 0 : performance.now() / 500;
		if (q.k === 17) {
			const progress = q.squad ? q.squad.progress / 240 : 0.94;
			arm.position.set(Math.sin(f * 6) * 0.71, 1.02 + progress * 1.36, -0.5);
			build.scaling.y = Math.max(0.02, progress);
		}
		if (q.k === 18) {
			rotor.rotation.x = f * 3;
			arm.rotation.y = f;
			head.position.y = q.dive ? -1.25 : 1.38 + Math.sin(f) * 0.11;
		}
		if (q.k === 19) {
			rotor.rotation.y = f * 0.8;
			arm.position.x = q.charge
				? -0.45
				: Math.min(0.18, Math.max(0, q.cool) / 130) * -1;
		}
	};
}
export function overlays(w: ReturnType<typeof art>) {
	const { box, disk } = w;
	const robots = new Map<object, ReturnType<typeof model>>();
	function model(kind: string, color: string, low: boolean) {
		const p = w.group(),
			arm = w.group(),
			face = w.group();
		arm.parent = p;
		face.parent = p;
		const flying = kind === "Carrier" || kind === "Drone",
			big = kind === "Titan" || kind === "Mech";
		box(ink, 0, 0, 0.42, 1.9, 1.34, 0.63, p);
		box(color, 0, 0, 1.22, 1.72, 1.29, 1.05, face);
		box(ink, 0, 0.46, 1.66, 1.74, 0.59, 0.79, face);
		for (const x of [-1, 1]) {
			box("76ffff", x * 0.39, 0.78, 1.65, 0.29, 0.14, 0.44, face);
			if (!low) {
				if (flying) {
					disk(ink, x * 1.3, 0, 1.05, 0.65, 0.38, p);
					disk(color, x * 1.3, 0, 1.3, 0.46, 0.12, p);
				} else box(metal, x * 0.84, 0, 0.38, 0.46, 1.57, 0.72, p);
				box(color, x * 1.1, 0.38, 1, 0.47, 1, 0.49, arm);
				if (big || kind === "Carrier")
					box(ink, x * 0.97, 0.55, 1.97, 0.52, 1.68, 0.47, p);
			}
		}
		if (!low) {
			disk(metal, 0, -0.46, 1.98, 0.5, 0.26, p);
			disk(color, 0, -0.46, 2.16, 0.36, 0.18, p);
		}
		const lamp = disk("81fa5e", 0, 0, 2.31, 0.23, 0.18, p),
			bar = box("81fa5e", 0, 0, 3, 2, 0.26, 0.15, p);
		return { p, arm, face, lamp, bar, low };
	}
	return { robots, model };
}
