import "@babylonjs/core/Culling/ray";
import { MeshBuilder as B } from "@babylonjs/core/Meshes/meshBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import type { Scene } from "@babylonjs/core/scene";
import { at as sample, maps } from "./map";
export const ink = "203249",
	metal = "617699",
	white = "f1f7ed",
	gold = "ffb529",
	colors = [
		"ff711c",
		"15baff",
		"83d731",
		"b564fa",
		"f34e98",
		"23e8cf",
		"717bff",
		"ffc434",
		"ff563c",
		"62f4a9",
		"ffd133",
		"ff5089",
		"ff7538",
		"c881ff",
		"40e4ff",
		"ee73cf",
		"6ce9ff",
		"ffb43b",
		"20e4d2",
		"ff5932",
	];
export function art(scene: Scene, miniature = false, map = 0, controls = true) {
	const layout = maps[map],
		length = (layout.route.length - 1) / 4,
		at = (d: number) => sample(d, map);
	const engine = scene.getEngine(),
		canvas = engine.getRenderingCanvas() as HTMLCanvasElement;
	const mats = new Map<string, StandardMaterial>();
	function mat(c: string) {
		let m = mats.get(c);
		if (!m) {
			m = new StandardMaterial(c, scene);
			m.diffuseColor = Color3.FromHexString(`#${c.slice(0, 6)}`);
			m.specularColor = Color3.Black();
			m.alpha = c.length > 6 ? Number(c.slice(6)) : 1;
			m.freeze();
			mats.set(c, m);
		}
		return m;
	}
	function group(x = 0, y = 0, h = 0) {
		const g = new TransformNode("part", scene);
		g.position.set(x, h, -y);
		return g;
	}
	function part(
		m: Mesh,
		c: string,
		x: number,
		y: number,
		z: number,
		parent?: TransformNode,
	) {
		m.material = mat(c);
		m.position.set(x, z, -y);
		if (parent) m.parent = parent;
		m.isPickable = false;
		return m;
	}
	function box(
		c: string,
		x: number,
		y: number,
		z: number,
		w: number,
		d: number,
		h: number,
		p?: TransformNode,
	) {
		return part(
			B.CreateBox("", { width: w, height: h, depth: d }, scene),
			c,
			x,
			y,
			z,
			p,
		);
	}
	function disk(
		c: string,
		x: number,
		y: number,
		z: number,
		r: number,
		h: number,
		p?: TransformNode,
		t = 24,
	) {
		return part(
			B.CreateCylinder(
				"",
				{ height: h, diameter: r * 2, tessellation: t },
				scene,
			),
			c,
			x,
			y,
			z,
			p,
		);
	}
	const cam = new FreeCamera("overhead", Vector3.Zero(), scene);
	cam.mode = 1;
	cam.minZ = 0.1;
	cam.maxZ = 500;
	new HemisphericLight("sun", new Vector3(-0.5, 1, -0.35), scene).intensity =
		1.08;
	let yaw = 0,
		pitch = 0.35,
		zoom = 1,
		cx = 60,
		cy = 37,
		inspect = false,
		saved = [zoom, cx, cy],
		drag = false;
	function resize() {
		const aspect = engine.getRenderWidth() / engine.getRenderHeight(),
			w = Math.max(62, 37 * aspect) / zoom;
		cam.orthoLeft = -w;
		cam.orthoRight = w;
		cam.orthoTop = w / aspect;
		cam.orthoBottom = -w / aspect;
		cam.position.set(
			cx + 120 * Math.sin(pitch) * Math.sin(yaw),
			120 * Math.cos(pitch),
			-cy - 120 * Math.sin(pitch) * Math.cos(yaw),
		);
		cam.setTarget(new Vector3(cx, 0, -cy));
	}
	function inspection(on: boolean) {
		if (on === inspect) return;
		inspect = on;
		if (on) saved = [zoom, cx, cy];
		else {
			[zoom, cx, cy] = saved;
			yaw = 0;
			pitch = 0.35;
		}
		resize();
	}
	if (controls) {
		canvas.onwheel = (e) => {
			e.preventDefault();
			zoom = Math.min(
				inspect ? 10 : 3,
				Math.max(1, zoom * Math.exp(-e.deltaY * 0.001)),
			);
			resize();
		};
		canvas.oncontextmenu = (e) => e.preventDefault();
		canvas.onpointerdown = (e) => {
			if (e.button || inspect) {
				drag = true;
				canvas.setPointerCapture(e.pointerId);
			}
		};
		canvas.onpointerup = canvas.onpointercancel = () => (drag = false);
		const pan = (e: PointerEvent) => {
			if (!drag) return;
			if (inspect && !e.button && e.buttons === 1) {
				yaw += e.movementX * 0.008;
				pitch = Math.min(1.35, Math.max(0.05, pitch + e.movementY * 0.006));
			} else {
				const k = (2 * (cam.orthoRight ?? 60)) / canvas.clientWidth;
				cx = Math.max(0, Math.min(120, cx - e.movementX * k));
				cy = Math.max(0, Math.min(74, cy - e.movementY * k));
			}
			resize();
		};
		canvas.addEventListener("pointermove", pan);
		scene.onDisposeObservable.add(() =>
			canvas.removeEventListener("pointermove", pan),
		);
	}
	function point(e: MouseEvent) {
		const ray = scene.createPickingRay(
			e.clientX - canvas.getBoundingClientRect().left,
			e.clientY - canvas.getBoundingClientRect().top,
			Matrix.Identity(),
			cam,
		);
		const p = ray.origin.add(
			ray.direction.scale(-ray.origin.y / ray.direction.y),
		);
		return { x: p.x, y: -p.z };
	}
	scene.clearColor.set(0.09, 0.16, 0.22, 1);
	if (miniature)
		return {
			cam,
			box,
			disk,
			group,
			move: (_t: number, _active = false) => {},
			inspection,
			point,
			resize,
			mat,
			part,
		};
	box(ink, 60, 37, -1, 126, 77, 1);
	for (let i = 0; i < 12; i++)
		for (let j = 0; j < 8; j++)
			box(
				layout.floor[(i * 5 + j * j) % 3],
				5 + i * 10,
				4.625 + j * 9.25,
				-0.3,
				9.97,
				9.22,
				0.6,
			);
	for (const x of [1, 119]) {
		box(metal, x, 37, 1, 1.7, 74, 2);
		for (let i = 0; i < 12; i++) box(gold, x, 3 + i * 6, 2.1, 1.5, 3, 0.25);
	}
	for (const y of [1, 73]) box(ink, 60, y, 0.5, 120, 1.8, 1);
	for (const y of [3, 5]) {
		box(y === 3 ? gold : metal, 59, y, 1, 116, 1.3, 1.5);
		for (let i = 0; i < 10; i++) box(ink, 6 + i * 12, y, 1, 1, 1.6, 1.9);
	}
	if (map === 0) {
		for (let i = 0; i < 3; i++) {
			const x = 15 + 8 * i;
			box(ink, x, 7, 2, 7, 6, 4);
			box(metal, x, 6.5, 4, 6.6, 4, 1);
			box("36f8e4", x, 8, 4.6, 3, 0.3, 0.2);
			box(colors[i], x, 9, 1, 3, 3, 2);
		}
		for (let i = 0; i < 7; i++) {
			const x = 86 + 4 * i;
			for (const h of [0.3, 3.1]) disk(ink, x, 7, h, 2, 0.4);
			disk(colors[i % 4], x, 7, 1.6, 1.7, 2.6);
			disk(metal, x, 7, 3.4, 0.7, 0.4);
		}
		for (const [x, y] of [
			[8, 63],
			[15, 65],
			[10, 57],
			[76, 7],
			[71, 6],
		]) {
			box("bd713c", x, y, 2, 5, 5, 4);
			box("ecad64", x, y, 4, 5, 5, 0.2);
			box("ffe0a5", x, y, 4.2, 1, 5, 0.25);
			box(white, x + 1.4, y - 1, 4.2, 1.2, 1, 0.2);
		}
	} else if (map === 1) {
		// Furnace row and refractory brickwork
		for (const y of [5, 7.3, 9.6])
			for (let i = 0; i < 17; i++)
				box(
					"8c493b",
					5 + 6.7 * i + (y === 7.3 ? 3 : 0),
					y,
					0.4,
					6.55,
					2.14,
					0.76,
				);
		for (const x of [13, 40, 67, 94]) {
			box("502e36", x, 6, 2, 16, 7, 4);
			box("bc5031", x, 6, 4, 14, 6, 1);
			for (const i of [-1, 0, 1]) {
				disk(ink, x + 4 * i, 6, 5, 1.9, 2);
				disk("ff6126", x + 4 * i, 6, 6.1, 1.43, 0.3);
				disk("ffcc4d", x + 4 * i, 6, 6.3, 0.88, 0.18);
			}
			box("ff9324", x, 9.7, 1.8, 11, 0.34, 1.4);
		}
		for (const x of [7, 15]) {
			disk("52333c", x, 62, 2, 3.8, 4);
			disk("ffa233", x, 62, 4.1, 3.1, 0.4);
			disk("ffe572", x, 62, 4.4, 2, 0.2);
		}
		for (let y = 12; y < 70; y += 8)
			box("a96148", 60, y, 0.012, 115, 0.15, 0.018);
	} else if (map === 2) {
		// Rail depot, sleepers, cargo cars and overhead crane
		for (let i = 0; i < 37; i++)
			box("27354b", 5 + i * 3, 7, 0.26, 1.45, 7, 0.54);
		for (const y of [5, 9]) box("bfd1df", 60, y, 0.7, 114, 0.56, 0.55);
		for (const [i, x] of [14, 33, 52, 87, 106].entries()) {
			box(ink, x, 7, 1, 17, 6, 1.3);
			const paint = ["e95536", "378dbc", "ecaa2a", "33b9ad", "cb5e48"][i];
			box(paint, x, 7, 3, 15, 5, 3.5);
			for (let n = -6; n <= 6; n += 2)
				box(paint, x + n, 7, 4.9, 0.55, 5.4, 0.43);
			box(white, x - 4, 7, 5.2, 3, 1.6, 0.16);
		}
		for (const x of [61, 78]) box(gold, x, 7, 3.1, 1.5, 7, 6.2);
		box(gold, 69.5, 7, 6, 20, 2, 1.5);
		box(ink, 70, 7, 6.8, 4.5, 4, 2);
		for (const y of [58, 64, 70]) {
			box(ink, 12, y, 1, 17, 4, 2);
			for (const x of [6, 11, 16]) box("8da3c8", x, y, 2, 4.6, 3, 1);
		}
		for (let x = 8; x < 116; x += 18) box("627399", x, 38, 0.02, 0.2, 59, 0.03);
	} else if (map === 3) {
		// Reactor stacks connected by illuminated power buses
		for (const y of [6, 9, 70]) {
			box("122c3e", 60, y, 0.4, 116, 1.5, 0.8);
			box("4ae7c9", 60, y, 0.83, 116, 0.45, 0.13);
		}
		for (const [x, y] of [
			[12, 7],
			[45, 7],
			[84, 7],
			[106, 7],
			[12, 63],
		]) {
			for (let i = 0; i < 6; i++)
				disk(
					i % 2 ? "39eacf" : "17293f",
					x,
					y,
					1 + i * 0.94,
					i % 2 ? 3.7 : 4.4,
					1,
					undefined,
					8,
				);
			disk(ink, x, y, 6.6, 3.2, 0.9, undefined, 8);
			disk("abffe2", x, y, 7.1, 1.76, 0.26, undefined, 6);
		}
		for (let i = 0; i < 9; i++) {
			const x = 8 + i * 13;
			box("35716e", x, 38, 0.022, 0.28, 60, 0.033);
			for (const y of [13, 37, 57])
				disk("4f9387", x, y, 0.046, 0.65, 0.044, undefined, 6);
		}
	}
	// These surveyed rectangles also drive placement and the map picker.
	for (const [l, t, r, b] of layout.blocked ?? []) {
		const w = r - l,
			d = b - t,
			x = (l + r) / 2,
			y = (t + b) / 2;
		if (map === 4) {
			box("699bb7", x, y, 0.5, w, d, 1);
			box("eafaff", x, y, 1.06, w - 0.34, d - 0.26, 0.47);
			for (let j = l + 2.8; j < r - 1.7; j += 5.25)
				for (let v = t + 2.5; v < b - 1.7; v += 5.9) {
					const size = 0.67 + 0.34 * Math.abs(Math.sin(j * 14 + v));
					disk("654643", j, v, 1.8, 0.51, 1.25, undefined, 6);
					for (let layer = 0; layer < 3; layer++) {
						const z = 2.46 + layer * 1.32 * size,
							rad = (2.34 - layer * 0.54) * size;
						const cone = (h: number, rr: number, col: string) =>
							part(
								B.CreateCylinder(
									"fir",
									{
										tessellation: 7,
										diameterTop: 0.12,
										diameterBottom: rr * 2,
										height: 2.9 * size,
									},
									scene,
								),
								col,
								j,
								v,
								h,
							);
						cone(z, rad, "19686b");
						cone(z + 0.48, rad * 0.87, "f2fcff");
					}
				}
			for (let j = l + 1; j < r - 1; j += 4)
				disk("f8fcff", j, b - 0.45, 1.08, 0.68, 0.66, undefined, 8);
		} else {
			box("091b37", x, y, 0.064, w, d, 0.11);
			box("0e4662", x, y, 0.14, w - 0.66, d - 0.66, 0.09);
			for (const s of [-1, 1]) {
				box(
					s === 1 ? "fe619d" : "45e8ff",
					x,
					y + s * (d / 2 - 0.16),
					0.26,
					w,
					0.28,
					0.3,
				);
				box("152841", x + s * (w / 2 - 0.15), y, 0.19, 0.42, d, 0.42);
			}
			for (let v = t + 1.2; v < b - 0.5; v += 1.7)
				for (let j = l + 2; j < r - 1; j += 4.8) {
					box(
						(v + j) % 3 > 2 ? "26a2bd" : "225675",
						j + 0.66 * Math.sin(j + v),
						v,
						0.225,
						1.61 + 0.62 * Math.cos(v),
						0.18,
						0.05,
					);
				}
			for (let j = l + 5; j < r - 4; j += 13)
				if (d > 9) {
					const boat = group(j, y, 0.23);
					boat.rotation.y = 0.18 * Math.cos(j);
					box(ink, 0, 0, 0.59, 8.4, 3.47, 1.18, boat);
					box(white, 0, 0, 1.27, 7.92, 3.21, 0.29, boat);
					box("1c3458", 2, 0, 2, 2.3, 2.76, 1.23, boat);
					box("58ecef", 2, 0, 2.72, 2.54, 2.92, 0.32, boat);
					for (const dir of [-1, 1])
						box(
							dir === 1 ? "f44486" : "8d63fb",
							-1.5,
							dir * 0.74,
							2,
							4.3,
							1.3,
							1.2,
							boat,
						);
				}
		}
	}
	if (map >= 4) {
		for (let i = 0; i < 15; i++) {
			const x = 6 + i * 7.6,
				h = 2 + ((i * 7) % 5);
			if (map === 4) {
				box("769bb6", x, 5, 1.75, 7.2, 6.5, 3.5);
				box("e5fbff", x, 5, 3.66, 7.3, 6.6, 0.5);
				for (const s of [-1, 1])
					box("316386", x + s * 1.55, 8.3, 2.17, 2, 0.15, 1.3);
			} else {
				box("192141", x, 5, h / 2, 6.9, 6.35, h);
				box("292953", x, 5, h + 0.17, 6.35, 5.8, 0.34);
				for (let k = -2; k <= 2; k++)
					box(
						(i + k) % 2 ? "ee66c2" : "54dfed",
						x + k * 1.19,
						8.23,
						h - 0.86,
						0.65,
						0.15,
						0.55,
					);
				box(i % 2 ? "ee66c2" : "54dfed", x, 5, h + 0.41, 4.76, 0.46, 0.13);
			}
		}
	}
	for (const [x, y] of [
		[8, 17],
		[111, 65],
	]) {
		box(ink, x, y, 2, 7, 8, 4);
		box(metal, x, y - 1, 4.5, 7.3, 6, 1.5);
		box("42fcdb", x, y, 5.4, 4, 0.5, 0.2);
		for (const s of [-1, 1]) box(gold, x + 3 * s, y, 3, 0.7, 8, 5);
	}
	// Floor paint, pallet lanes, service vents and a parked loader.
	for (const [x, y] of [
		[6, 31],
		[100, 13],
		[93, 68],
		[26, 60],
	]) {
		for (let i = 0; i < 5; i++)
			box("ffd36b", x + i * 2, y, 0.024, 1.2, 0.22, 0.035);
		for (let i = 0; i < 3; i++)
			box("ffd36b", x, y + i * 1.6, 0.024, 0.22, 0.86, 0.035);
	}
	for (const x of [2.5, 117.5])
		for (const y of [22, 50]) {
			box(ink, x, y, 0.38, 1.7, 5, 0.72);
			for (let j = -2; j <= 2; j++) box(metal, x, y + j, 0.82, 1.38, 0.5, 0.23);
		}
	for (let i = 0; i < 4; i++)
		box(gold, 28 + i * 1.1, 71, 0.02, 0.52, 2, 0.03).rotation.y = 0.45;
	if (map === 0) {
		for (const x of [40, 63]) {
			box(metal, x, 5, 1.6, 7, 6, 3);
			box(ink, x, 5, 3.25, 6.5, 5.6, 0.32);
			for (let j = 0; j < 6; j++)
				box("54738a", x, 3 + j * 0.8, 3.48, 6, 0.44, 0.2);
		}
		for (let i = 0; i < 7; i++) {
			const x = 86 + 4 * i;
			disk(colors[i % 4], x, 7, 3.29, 1.58, 0.22);
			disk(ink, x, 7, 3.54, 0.58, 0.2);
		}
		for (const s of [-1, 1]) {
			box(ink, 16 + s * 1.85, 58, 1, 1.2, 4.3, 1.9);
			box(metal, 16 + s * 1.35, 61.35, 0.38, 0.52, 4.1, 0.72);
		}
		box(gold, 16, 57.8, 1.75, 4.1, 5, 2.8);
		box(ink, 16, 58.4, 3.65, 3.85, 3.6, 1.8);
		box("488296", 16, 59.5, 4.52, 3.5, 1.5, 0.48);
		box(gold, 16, 57.9, 4.95, 3.94, 2.8, 0.46);
		box(ink, 16, 60.4, 2.5, 5, 0.55, 4.8);
		disk("ff6d22", 17.4, 57, 5.35, 0.41, 0.67);
	}
	function angle(d: number) {
		const a = at(d - 0.5),
			b = at(d + 0.5);
		return Math.atan2(b.y - a.y, b.x - a.x);
	}
	// Extrude the belt cross section around the sampled centreline.
	const rail = (offset: number, h: number) =>
		layout.route.map(({ x, y }, i) => {
			const theta = angle(i / 4);
			return new Vector3(
				x - Math.sin(theta) * offset,
				h,
				-y - Math.cos(theta) * offset,
			);
		});
	function strip(name: string, colour: string, profile: number[][]) {
		const mesh = B.CreateRibbon(
			name,
			{
				pathArray: profile.map(([off, h]) => rail(off, h)),
				sideOrientation: Mesh.DOUBLESIDE,
			},
			scene,
		);
		mesh.material = mat(colour);
		mesh.isPickable = false;
	}
	strip("chassis", ink, [
		[-1.88, 0.01],
		[-1.88, 0.23],
		[1.88, 0.23],
		[1.88, 0.01],
	]);
	strip("rubber", "435774", [
		[-1.5, 0.27],
		[1.5, 0.27],
	]);
	for (const side of [-1, 1]) {
		strip("guide", "899cb2", [
			[side * 1.58, 0.24],
			[side * 1.76, 0.24],
		]);
		strip("lip", "283b52", [
			[side * 1.49, 0.23],
			[side * 1.49, 0.29],
		]);
	}
	for (let i = 0; i < length; i += 2) {
		const q = at(i),
			theta = angle(i);
		box("344960", q.x, q.y, 0.279, 0.075, 2.96, 0.014).rotation.y = theta;
		if (Math.abs(Math.sin(angle(i + 0.65) - angle(i - 0.65))) > 0.12) {
			const side = -Math.sign(Math.sin(angle(i + 0.65) - angle(i - 0.65)));
			box(
				gold,
				q.x - side * 1.68 * Math.sin(theta),
				q.y + side * 1.68 * Math.cos(theta),
				0.26,
				0.83,
				0.24,
				0.032,
			).rotation.y = theta;
		}
	}
	if (map === 3)
		for (const [x, y] of [
			[67, 40],
			[90, 45],
		]) {
			disk(ink, x, y, 0.3, 2.65, 0.07, undefined, 16);
			disk(metal, x, y, 0.34, 2.32, 0.04, undefined, 16);
			disk("435774", x, y, 0.37, 2.04, 0.03, undefined, 16);
			for (const side of [-1, 1])
				for (const dir of [-1, 1])
					disk(gold, x + side * 1.54, y + dir * 1.54, 0.395, 0.13, 0.04);
		}
	function merge(meshes: Mesh[]) {
		for (const m of mats.values()) {
			const list = meshes.filter((q) => q.material === m);
			if (list.length > 1) Mesh.MergeMeshes(list, true, true);
		}
	}
	// Use the exact placement boundary for the molten surface and its steel coping.
	for (const { x, y, rim, edges } of layout.pools) {
		const loop = [...rim, rim[0]];
		const ring = (scale: number, h: number) =>
			loop.map(
				(q) => new Vector3(x + (q.x - x) * scale, h, -y - (q.y - y) * scale),
			);
		const fill = (colour: string, scale: number, h: number) => {
			const surface = B.CreateRibbon(
				"melt",
				{
					pathArray: [ring(scale, h), ring(0, h)],
					sideOrientation: Mesh.DOUBLESIDE,
				},
				scene,
			);
			surface.material = mat(colour);
			surface.isPickable = false;
		};
		fill("e9401c", 1, 0.14);
		fill("ff7620", 0.92, 0.16);
		fill("ff9e27", 0.78, 0.18);
		for (const { q, b, dx, dy, len } of edges) {
			const theta = Math.atan2(dy, dx),
				mx = (q.x + b.x) / 2,
				my = (q.y + b.y) / 2;
			box(ink, mx, my, 0.16, len + 0.5, 0.78, 0.32).rotation.y = theta;
			box("8694a1", mx, my, 0.34, len, 0.39, 0.08).rotation.y = theta;
			const count = Math.max(1, Math.round(len / 3.5));
			for (let j = 0; j < count; j++) {
				const u = (j + 0.5) / count;
				box(
					"324660",
					q.x + dx * u,
					q.y + dy * u,
					0.42,
					0.32,
					0.74,
					0.13,
				).rotation.y = theta;
			}
			disk(ink, q.x, q.y, 0.23, 0.47, 0.45, undefined, 8);
			disk(gold, q.x, q.y, 0.49, 0.21, 0.1, undefined, 6);
		}
		const feed = edges.reduce((a, b) => (a.len > b.len ? a : b));
		const port = group((feed.q.x + feed.b.x) / 2, (feed.q.y + feed.b.y) / 2);
		port.rotation.y = Math.atan2(feed.dy, feed.dx);
		box(ink, 0, 0, 0.45, 2.8, 1.58, 0.9, port);
		box(metal, 0, 0, 1, 2.51, 1.33, 0.31, port);
		for (const d of [-0.73, 0, 0.73]) {
			box("ffc245", d, 0.87, 0.51, 0.33, 1.5, 0.45, port);
			box(ink, d, 0, 1.19, 0.31, 0.85, 0.08, port);
		}
	}
	// Parent transforms must be baked before merging the inlet grilles.
	for (const m of scene.meshes) if (m.parent) m.computeWorldMatrix(true);
	merge(scene.meshes.slice() as Mesh[]);
	const bubbles = layout.pools.flatMap(({ x, y, rim }) =>
		rim.flatMap((q, i) =>
			[0.37, 0.69].map((f, j) =>
				disk(
					i % 2 ? "ffe060" : "ff6624",
					x + f * (q.x - x),
					y + f * (q.y - y),
					0.22,
					0.18 + 0.09 * ((i + j) % 4),
					0.085,
					undefined,
					10,
				),
			),
		),
	);
	const arrows = Array.from({ length: Math.floor(length / 10) }, () => {
		const g = group();
		for (const s of [-1, 1])
			box("ffe5a2", 0, s * 0.4, 0.47, 1.15, 0.32, 0.1, g).rotation.y =
				-s * 0.74;
		return g;
	});
	const ring = group(32, 35);
	const ice = disk("3bdeff.26", 0, 0, 0.38, 11, 0.025, ring, 48);
	const studs: Mesh[] = [];
	for (let i = 0; i < 36; i++) {
		const a = (i * Math.PI) / 18;
		const m = box(
			"b8fffa",
			11 * Math.cos(a),
			11 * Math.sin(a),
			0.43,
			1.1,
			0.32,
			0.08,
			ring,
		);
		m.rotation.y = a + Math.PI / 2;
		studs.push(m);
	}
	const fans = (map >= 4 ? [] : [46, 52, 58]).map((x) => {
		disk(ink, x, 7, 1.85, 2.95, 0.66);
		disk("428094", x, 7, 2.22, 2.6, 0.16);
		const rotor = group(x, 7, 2.5);
		for (let j = 0; j < 5; j++) {
			const a = j * 1.257;
			box(
				"90c8cf",
				1.36 * Math.sin(a),
				1.36 * Math.cos(a),
				0,
				1,
				1.97,
				0.22,
				rotor,
			).rotation.y = -a + 0.27;
		}
		disk(gold, 0, 0, 0.16, 0.72, 0.42, rotor);
		return rotor;
	});
	const beacons = [29, 41].map((y) => {
		box(ink, 19, y, 0.62, 2.4, 2.4, 1.24);
		disk(white, 19, y, 1.4, 1, 0.38);
		return disk("25edff", 19, y, 1.95, 0.78, 0.76);
	});
	function move(
		t: number,
		active = false,
		reverse = false,
		temps: number[] = [],
	) {
		bubbles.forEach((m, i) => {
			let n = i,
				idx = 0;
			while (
				idx < layout.pools.length - 1 &&
				n >= layout.pools[idx].rim.length * 2
			) {
				n -= layout.pools[idx].rim.length * 2;
				idx++;
			}
			const heat = temps[idx] ?? 0;
			m.material = mat(
				heat > 70
					? "ffffa0"
					: heat > 30
						? "ffda47"
						: i % 2
							? "ffe060"
							: "ff6624",
			);
			m.scaling.setAll(0.65 + heat * 0.012 + 0.42 * Math.sin(t * 3 + i * 7));
		});
		for (const fan of fans) fan.rotation.y = t * 3;
		ice.material = mat(active ? "33dafa.48" : "008eb5.13");
		ring.rotation.y = active ? t * 0.42 : 0;
		for (const m of studs) m.material = mat(active ? "e7ffff" : "b7e3e9");
		for (const m of beacons)
			m.material = mat(active && Math.sin(t * 8) > 0 ? "ffffff" : "1ccced");

		arrows.forEach((g, i) => {
			const d =
					((i * length) / arrows.length +
						(((reverse ? -1 : 1) * t * 3) % length) +
						length) %
					length,
				a = at(d);
			g.position.set(a.x, 0, -a.y);
			g.rotation.y = angle(d) + (reverse ? Math.PI : 0);
		});
	}
	resize();
	return { cam, box, disk, group, move, inspection, point, resize, mat, part };
}
