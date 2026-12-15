import { machine } from "./machines";
import { accents } from "./badges";
import "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { prefs } from "./audio";
import { type art, colors, ink, white, metal, gold } from "./art";
import { type Tower, range, heroLevel } from "./towers";
import { footprint } from "./map";
export function models(w: ReturnType<typeof art>, field = false) {
	const { box, disk, group } = w;
	// Keep a single geometry buffer for repeated machine parts.
	const templates = new Map<string, Mesh>();
	function make(t: Tower) {
		const p = group(t.x, t.y),
			c = colors[t.k],
			head = group(0, 0, 1.55);
		head.parent = p;
		if (field) p.scaling.x = p.scaling.z = footprint(t.k) / 2.45;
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
		let animate = t.k >= 17 ? machine(w, head, t) : undefined;
		if (t.k >= 17) {
			animate?.(t);
		} else if (t.k >= 12 && t.k < 15) {
			const role = t.k - 12,
				lv = heroLevel(t),
				trim = [gold, "79ffbf", "c2fcff"][role];
			for (const s of [-1, 1]) {
				if (lv >= 2) box(trim, 0.4, s * 1.86, 1.55, 2.2, 1, 0.45, head);
				if (lv >= 4)
					box(white, -1.17, s * 1.93, 2.1, 0.7, 1, 2.8, head).rotation.x =
						s * 0.32;
				if (lv >= 5)
					disk(trim, 1.27, s * 1.83, 1.9, 0.46, 1.3, head, 6).rotation.z = 1.57;
				if (lv >= 7) box(c, -1.4, s * 2.42, 1.15, 1.6, 1.36, 1.5, head);
				if (lv >= 8)
					box(trim, -1.5, s * 2.85, 2.67, 0.65, 0.58, 2.85, head).rotation.x =
						s * 0.42;
				if (lv >= 9) box(gold, 0.65, s * 1.64, 2.69, 1.7, 0.34, 1.04, head);
			}
			if (t.k === 13) {
				box(metal, -1, 0, 3.73, 0.17, 0.16, 2, head).rotation.z = 0.23;
				disk("f367ff", -1.21, 0, 4.75, 0.22, 0.32, head);
				for (let j = 0; j < lv; j++) {
					const a = (j * Math.PI) / 10;
					box(
						j < 10 ? "67eeff" : "d989ff",
						2.08 * Math.cos(a),
						2.08 * Math.sin(a),
						0.14,
						0.28,
						0.32,
						0.22,
						head,
					);
				}
				if (lv >= 11)
					for (const i of [-1, 1]) {
						disk("b158ff", -0.4, i * 2.42, 3.7, 0.62, 0.53, head);
						disk("80fffa", -0.4, i * 2.42, 4, 0.4, 0.15, head);
					}
				if (lv >= 16) disk("6aeaff.55", 0, 0, 4.35, 2.56, 0.13, head);
				if (lv === 20)
					for (const i of [-1, 1])
						box(
							"db73ff",
							-0.65,
							i * 2.3,
							2.85,
							0.54,
							2.4,
							1.2,
							head,
						).rotation.x = i * 0.65;
			}
			if (lv >= 3) disk(trim, 0, 0, 3.66, 0.69, 0.62, head, 6);
			if (lv >= 6) box(trim, 1.34, 0, 3.11, 0.61, 3.56, 0.4, head);
			if (lv >= 10)
				for (let j = -1; j <= 1; j++)
					box(gold, 0.2, j * 0.8, 4.05, 0.52, 0.55, j ? 1.45 : 2.36, head);

			box(ink, 0, 0, 0.69, 2.45, 2.3, 1.84, head);
			box(c, 0, 0, 2.25, 2.85, 3.16, 1.85, head);
			box(ink, 1.32, 0, 2.26, 0.52, 2.89, 1.07, head);
			for (const side of [-1, 1]) {
				box(
					role === 0 ? gold : white,
					1.62,
					side * 0.67,
					2.33,
					0.14,
					0.58,
					0.3,
					head,
				).rotation.x = side * 0.24;
				box(c, 0.48, side * 1.76, 0.72, 1.88, 0.8, 1.27, head);
				if (!role) {
					disk(metal, 1.62, side * 1.76, 0.72, 0.7, 1.32, head, 8).rotation.z =
						1.57;
					disk(gold, 2.31, side * 1.76, 0.72, 0.46, 0.32, head, 8).rotation.z =
						1.57;
				} else if (role === 1) {
					box(ink, -0.4, side * 1.48, 3.62, 0.27, 0.24, 1.96, head);
					disk("7affe7", -0.4, side * 1.48, 4.63, 0.39, 0.47, head);
				} else
					for (let j = 0; j < 3; j++)
						box(white, 1, side * 1.96, 0.9, 0.34, 0.36, 2.7, head).rotation.x =
							j * 1.047;
			}
			disk(gold, 0, 0, 3.27, 0.81, 0.22, head, 6);
			for (let i = 0; i < t.tiers[2]; i++)
				box(white, 1.1, (i - 2) * 0.48, 3.23, 0.5, 0.3, 0.17, head);
		} else if (t.k === 10) {
			disk(ink, 0, 0, 0.76, 1.41, 1.8, head, 8);
			disk(c, 0, 0, 1.73, 1.5, 0.42, head, 8);
			box(metal, 1.15, 0, 1.2, 3, 0.75, 0.64, head);
			for (const s of [-1, 1]) {
				box(c, 2.34, s * 1.08, 1.2, 2, 0.58, 0.92, head).rotation.y = s * 0.55;
				box(ink, 3.38, s * 1.13, 1.2, 1.2, 0.54, 0.74, head).rotation.y =
					-s * 0.85;
			}
			disk(white, 0, 0, 2.1, 0.63, 0.32, head);
		} else if (t.k === 11) {
			for (const side of [-1, 1])
				box(c, 0, side * 1.53, 1.19, 1.25, 0.68, 3.15, head);
			box(ink, 0, 0, 2.73, 1.84, 4.05, 0.64, head);
			disk(metal, 0, 0, 1.78, 0.63, 2, head);
			for (let i = 0; i < 3; i++)
				disk(
					i === 1 ? white : c,
					0,
					0,
					0.23 + i * 0.31,
					1.43 - i * 0.09,
					0.3,
					head,
					10,
				);
			disk(gold, 0, 0, 3.2, 0.78, 0.41, head);
		} else if (t.k < 2) {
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
		} else if (t.k === 15) {
			box(ink, 0, 0, 0.43, 2.84, 2.64, 1.26, head);
			box(gold, 1.45, 0, 0.6, 0.24, 1.51, 0.46, head);
			for (let i = 0; i < 4; i++)
				disk(
					i === 3 ? white : c,
					0,
					0,
					1.2 + i * 0.39,
					1 + i * 0.34,
					0.42,
					head,
					8,
				);
			disk(ink, 0, 0, 2.61, 1.53, 0.15, head, 8);
			disk("60448b", 0, 0, 2.7, 0.86, 0.12, head, 8);
		} else if (t.k === 16) {
			disk(ink, 0, 0, 0.5, 1.89, 1.24, head, 8);
			disk(c, 0, 0, 1.18, 1.77, 0.27, head);
			for (let i = 0; i < 3; i++)
				box(white, 0, 0, 1.52, 3.38, 0.32, 0.31, head).rotation.y =
					(i * Math.PI) / 3;
			disk(metal, 0, 0, 1.86, 0.64, 0.43, head);
		} else if (t.k === 8) {
			disk(ink, 0, 0, 0.95, 1.39, 2.43, head);
			for (let j = 0; j < 3; j++)
				disk(j === 1 ? gold : c, 0, 0, 0.27 + j * 0.66, 1.55, 0.48, head);
			disk(metal, 0, 0, 2.25, 1.24, 0.36, head);
			for (const i of [-1, 1]) {
				disk(ink, 1.67, i * 0.65, 1.42, 0.59, 2.34, head).rotation.z = 1.57;
				disk(gold, 2.76, i * 0.65, 1.42, 0.65, 0.46, head).rotation.z = 1.57;
				disk(c, 3.05, i * 0.65, 1.42, 0.46, 0.2, head).rotation.z = 1.57;
			}
		} else if (t.k === 9) {
			disk(ink, 0, 0, 0.7, 1.36, 1.69, head, 6);
			disk(c, 0, 0, 1.53, 1.54, 0.4, head, 6);
			disk(white, 0, 0, 2.54, 0.3, 2.2, head);
			for (let i = 0; i < 3; i++)
				disk(
					i === 2 ? gold : c,
					0,
					0,
					2.04 + i * 0.73,
					1.2 - 0.35 * i,
					0.23,
					head,
				);
			for (const y of [-1.48, 1.48]) {
				box(ink, 0, y, 1.12, 0.46, 0.46, 2.4, head);
				disk(c, 0, y, 2.47, 0.35, 0.41, head);
			}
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
		// Specialization hardware, shared by the map and the blueprint camera.
		if (t.k < 12) {
			if (reach >= 2 && [0, 1, 2, 4, 6, 8].includes(t.k)) {
				disk(ink, -1.65, 0, 3.82, 0.59, 1.38, head).rotation.z = 1.57;
				disk(a, -0.89, 0, 3.82, 0.47, 0.2, head).rotation.z = 1.57;
			}
			if (t.k === 10 && power >= 4)
				for (const s of [-1, 1]) {
					box(
						power === 5 ? gold : white,
						2.55,
						s * 1.39,
						1.56,
						2.35,
						0.59,
						0.78,
						head,
					).rotation.y = s * 0.38;
					disk(ink, 2.31, s * 1.34, 2.04, 0.32, 0.22, head, 8);
					if (power === 5)
						box(
							"f55833",
							3.62,
							s * 0.99,
							1.5,
							0.76,
							0.38,
							1.27,
							head,
						).rotation.y = -s * 0.57;
				}
			if (t.k === 0 && power >= 3)
				for (let i = 0; i < 3; i++)
					disk(
						i === 2 ? gold : metal,
						4.15 + i * 0.31,
						0,
						0.65,
						0.48 - i * 0.14,
						0.35,
						head,
						8,
					).rotation.z = 1.57;
			if (t.k === 1 && power)
				for (let i = 0; i < power; i++)
					disk(
						i % 2 ? gold : "ff4722",
						1.06 + i * 0.36,
						0,
						0.66,
						1.11,
						0.16,
						head,
					).rotation.z = 1.57;
			if (t.k === 1 && rate === 5)
				for (const y of [-1.5, -0.75, 0.75, 1.5])
					disk("65fff0", 3, y, 1.4, 0.32, 1.1, head, 6).rotation.z = 1.57;
			if (t.k === 2 || t.k === 4 || t.k === 8) {
				for (const y of [-1, 1])
					if (power) {
						disk(ink, -0.64, y * 1.52, 2.04, 0.54, 2.34, head);
						disk(
							t.k === 8 ? "ff5a13" : t.k === 4 ? "fe74be" : "b1ff3c",
							-0.64,
							y * 1.52,
							2.06,
							0.56,
							1 + power * 0.18,
							head,
						);
					}
				if (rate >= 3)
					for (let j = 0; j < 3; j++)
						box(white, 2.27, 0, 2.42, 0.22, 0.2, 2.3, head).rotation.x =
							j * 1.047;
			}
			if (t.k === 3 || t.k === 7) {
				for (let j = 0; j < reach; j++)
					disk(
						j === reach - 1 ? gold : metal,
						-1.75,
						0,
						3.13 + j * 0.28,
						1 + j * 0.18,
						0.31,
						head,
						8,
					);
				if (reach)
					disk(
						ink,
						-1.75,
						0,
						3.19 + reach * 0.28,
						0.72 + reach * 0.16,
						0.11,
						head,
						8,
					);
				if (t.k === 3 && rate) {
					box(ink, 0.5, 0, 2.82, 1, 2.87, 0.86, head);
					box(a, 1.02, 0, 2.82, 0.15, 2.47, 0.3, head);
				}
				if (power)
					for (let j = 0; j < power; j++)
						disk(colors[j], 1.84, (j - 2) * 0.49, 3.06, 0.24, 0.58, head);
			}
			if (t.k === 5 || t.k === 9)
				for (const y of [-1, 1]) {
					if (reach) {
						box(
							metal,
							-0.6,
							y * 1.83,
							2.78,
							0.19,
							0.19,
							1.5 + reach * 0.48,
							head,
						);
						disk(a, -0.6, y * 1.83, 3.55 + reach * 0.24, 0.32, 0.37, head);
					}
					if (power)
						box(gold, 0.91, y * 1.81, 2.56, 0.35, 0.41, power * 0.4, head);
				}
			if (t.k === 6)
				for (let j = 0; j < power; j++)
					disk(
						j % 2 ? "ff9734" : gold,
						0,
						0,
						3.52 + j * 0.24,
						0.99 + j * 0.1,
						0.12,
						head,
					);
		}
		if (t.tiers.includes(5)) {
			disk(gold, 0, 0, 0.81, 2.32, 0.12, p);
			head.scaling.setAll(1.12);
		}
		if ([0, 1, 3].includes(t.k) && t.tiers.includes(5)) {
			const path = t.tiers.indexOf(5);
			const tint = ["57ffde", "ad99ff", "ff9534"][path];
			const halo = group(0, 0, 1.12);
			halo.parent = p;
			for (let j = 0; j < 8; j++) {
				const a = j * Math.PI / 4;
				box(tint, 2.05 * Math.cos(a), 2.05 * Math.sin(a), 0, .28, .28, .32, halo);
			}
			animate = (unit: Tower) => {
				halo.setEnabled(unit.active > 0 || (unit.k === 3 && unit.cd > 30 * [59, 60, 74][path]));
				if (!prefs.motion) halo.rotation.y = unit.active * .045 + unit.cd * .03;
			};
			animate(t);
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
		return {
			p,
			head,
			animate,
			key: [t.k, ...t.tiers, t.k >= 12 && t.k < 15 ? heroLevel(t) : 0].join(),
		};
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
			if (
				u &&
				u.key !==
					[t.k, ...t.tiers, t.k >= 12 && t.k < 15 ? heroLevel(t) : 0].join()
			) {
				u.p.dispose();
				u = undefined;
			}
			if (!u) {
				u = make(t);
				units.set(t.id, u);
			}
			u.p.position.set(t.x, 0, -t.y);
			u.animate?.(t);
			print(t, u);
			u.head.rotation.y = t.aim;
		}
		radius.setEnabled(!!preview);
		foot.setEnabled(!!preview && ghost);
		if (preview) {
			const t = preview;
			radius.position.set(t.x, 0.42, -t.y);
			radius.scaling.set(range(t), 1, range(t));
			foot.scaling.x = foot.scaling.z = footprint(t.k) / 2.45;
			foot.position.set(t.x, 0.5, -t.y);
			foot.material = w.mat(ok ? "90ff74.55" : "ff2323.8");
		}
	}
	return draw;
}
