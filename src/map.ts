export type Point = { x: number; y: number };
export const route: Point[] = [];
function line(x: number, y: number, points = route) {
	const a = points.at(-1) ?? { x, y },
		n = Math.round(Math.hypot(x - a.x, y - a.y) * 4);
	if (!n) points.push({ x, y });
	for (let i = 1; i <= n; i++)
		points.push({ x: a.x + ((x - a.x) * i) / n, y: a.y + ((y - a.y) * i) / n });
}
line(12, 17);
for (const [x, y, s] of [
	[85, 23, 1],
	[34, 35, -1],
	[81, 47, 1],
	[50, 59, -1],
]) {
	for (let i = 0; i <= 36; i++) {
		const a = (Math.PI * i) / 36;
		line(x + s * 6 * Math.sin(a), y - 6 * Math.cos(a));
	}
}
line(108, 65);
// Tangent arcs use the same quarter-unit samples for motion, placement and mesh.
export const bendRadius = 3;
function belt(nodes: number[][]) {
	const points: Point[] = [];
	line(nodes[0][0], nodes[0][1], points);
	for (let i = 1; i < nodes.length - 1; i++) {
		const [x, y] = nodes[i],
			[px, py] = nodes[i - 1],
			[nx, ny] = nodes[i + 1];
		const a = Math.atan2(y - py, x - px),
			b = Math.atan2(ny - y, nx - x);
		const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a)),
			r = bendRadius * Math.sign(turn);
		const cut = r * Math.tan(turn / 2);
		const sx = x - cut * Math.cos(a),
			sy = y - cut * Math.sin(a);
		const last = points[points.length - 1];
		if ((sx - last.x) * Math.cos(a) + (sy - last.y) * Math.sin(a) < -1e-6)
			throw Error("Belt segment too short for minimum radius");
		if (Math.hypot(sx - last.x, sy - last.y) > 1e-6) line(sx, sy, points);
		const slices = Math.ceil(Math.abs(turn * r) * 4);
		for (let j = 1; j <= slices; j++) {
			const heading = a + (turn * j) / slices;
			points.push({
				x: sx + r * (Math.sin(heading) - Math.sin(a)),
				y: sy + r * (Math.cos(a) - Math.cos(heading)),
			});
		}
	}
	const [x, y] = nodes[nodes.length - 1];
	line(x, y, points);
	return points;
}
function basin(x: number, y: number, vertices: number[][]) {
	const rim = vertices.map(([x, y]) => ({ x, y }));
	const edges = rim.map((q, i) => {
		const b = rim[(i + 1) % rim.length],
			dx = b.x - q.x,
			dy = b.y - q.y,
			len = Math.hypot(dx, dy);
		return { q, b, dx, dy, len };
	});
	return { x, y, rim, edges };
}
export const waveNames = ["Easy", "Medium", "Hard", "Final"];
export const maps = [
	{
		name: "Workbench",
		floor: ["73b8b2", "78bbb4", "76b9b3"],
		route,
		pools: [
			basin(73, 35, [
				[68, 33],
				[70, 32],
				[77, 32],
				[80, 34],
				[80, 36],
				[77, 38],
				[70, 38],
				[68, 37],
			]),
			basin(98, 47, [
				[93, 38],
				[96, 35],
				[102, 35],
				[105, 39],
				[105, 48],
				[99, 55],
				[94, 55],
				[92, 52],
			]),
		],
	},
	{
		name: "Meltworks",
		floor: ["c58963", "cb9067", "c88c63"],
		route: belt([
			[12, 17],
			[46, 17],
			[46, 26],
			[30, 26],
			[30, 48],
			[55, 48],
			[55, 17],
			[99, 17],
			[99, 38],
			[72, 38],
			[72, 55],
			[35, 55],
			[35, 65],
			[108, 65],
		]),
		pools: [
			basin(40, 37, [
				[34, 32],
				[37, 30],
				[47, 30],
				[50, 33],
				[50, 38],
				[46, 44],
				[36, 44],
				[34, 41],
			]),
			basin(65, 28, [
				[59, 23],
				[62, 21],
				[67, 21],
				[70, 24],
				[70, 30],
				[63, 39],
				[59, 39],
			]),
			basin(85, 26, [
				[75, 24],
				[79, 21],
				[94, 21],
				[96, 23],
				[96, 30],
				[92, 34],
				[82, 34],
				[75, 29],
			]),
			basin(86, 52, [
				[76, 45],
				[80, 42],
				[99, 42],
				[102, 45],
				[102, 50],
				[94, 58],
				[79, 58],
				[76, 55],
			]),
		],
	},
	{
		name: "Switchyard",
		floor: ["7083a4", "7083a4", "7889ac"],
		route: belt([
			[12, 17],
			[30, 17],
			[48, 35],
			[66, 17],
			[84, 35],
			[102, 17],
			[108, 23],
			[78, 53],
			[60, 35],
			[42, 53],
			[24, 35],
			[24, 51],
			[38, 65],
			[108, 65],
		]),
		pools: [
			basin(34, 34, [
				[29, 30],
				[32, 28],
				[41, 37],
				[41, 41],
				[38, 43],
				[29, 34],
			]),
			basin(58, 50, [
				[48, 52],
				[60, 40],
				[70, 50],
				[70, 54],
				[65, 59],
				[54, 59],
				[48, 55],
			]),
			basin(92, 55, [
				[84, 54],
				[97, 41],
				[102, 41],
				[102, 54],
				[96, 60],
				[86, 60],
				[84, 58],
			]),
		],
	},
	{
		name: "Core Foundry",
		floor: ["29575c", "305f62", "2a595e"],
		route: belt([
			[12, 17],
			[28, 17],
			[28, 55],
			[90, 55],
			[90, 16],
			[44, 16],
			[44, 40],
			[73, 40],
			[73, 29],
			[59, 29],
			[59, 35],
			[67, 35],
			[67, 45],
			[102, 45],
			[102, 65],
			[108, 65],
		]),
		pools: [
			basin(36, 30, [
				[31, 25],
				[34, 22],
				[38, 22],
				[41, 25],
				[41, 34],
				[37, 44],
				[33, 44],
				[31, 41],
			]),
			basin(52, 30, [
				[47, 24],
				[50, 21],
				[57, 21],
				[58, 24],
				[55, 34],
				[53, 37],
				[49, 37],
				[47, 35],
			]),
			basin(80, 28, [
				[76, 23],
				[79, 20],
				[85, 20],
				[87, 22],
				[87, 38],
				[83, 41],
				[79, 41],
				[76, 36],
			]),
			basin(60, 62, [
				[42, 61],
				[46, 58],
				[73, 58],
				[79, 61],
				[79, 64],
				[75, 66],
				[46, 66],
				[42, 64],
			]),
		],
	},
	{
		name: "Alpine Depot",
		floor: ["aacddd", "b9dce6", "b3d8e9"],
		route: belt([
			[12, 17],
			[82, 17],
			[82, 34],
			[31, 34],
			[31, 50],
			[94, 50],
			[94, 65],
			[108, 65],
		]),
		pools: [
			basin(58, 25, [
				[46, 23],
				[50, 21],
				[66, 21],
				[70, 24],
				[67, 30],
				[50, 30],
				[46, 28],
			]),
			basin(81, 42, [
				[73, 40],
				[76, 38],
				[91, 38],
				[91, 44],
				[85, 46],
				[73, 46],
			]),
		],
		blocked: [
			[91, 10, 118, 31],
			[3, 46, 25, 71],
			[29, 60, 70, 71],
			[5, 23, 23, 29],
			[105, 39, 118, 55],
		],
	},
	{
		name: "Neon Harbor",
		floor: ["534d7a", "574f80", "5c5589"],
		route: belt([
			[12, 17],
			[34, 17],
			[34, 42],
			[69, 42],
			[69, 24],
			[91, 24],
			[91, 65],
			[108, 65],
		]),
		pools: [
			basin(54, 34, [
				[45, 33],
				[49, 29],
				[62, 29],
				[64, 36],
				[62, 38],
				[46, 38],
			]),
			basin(82, 54, [
				[78, 49],
				[81, 46],
				[87, 46],
				[87, 59],
				[80, 59],
				[78, 57],
			]),
		],
		blocked: [
			[3, 49, 68, 71],
			[3, 30, 21, 46],
			[42, 7, 60, 22],
			[63, 7, 118, 14],
			[99, 19, 118, 57],
			[76, 64, 86, 71],
			[75, 32, 83, 39],
		],
	},
];
export const mapRank = (index: number) =>
	index === 5 ? "Expert" : index === 4 ? "Advanced" : "Standard";
export const length = (route.length - 1) / 4;
export const at = (d: number, map = 0) => {
	const r = maps[map].route;
	return r[Math.max(0, Math.min(r.length - 1, Math.round(d * 4)))];
};
export const footprint = (k?: number) =>
	k === 3 || k === 7 || k === 17 ? 4.9 : 2.45;
export function terrain(p: Point, map: number, k: number) {
	let gap = Infinity;
	for (const { edges } of maps[map].pools) {
		let inside = true,
			nearest = Infinity;
		for (const { q, dx, dy, len } of edges) {
			const x = p.x - q.x,
				y = p.y - q.y;
			if (dx * y - dy * x < 0) inside = false;
			const u = Math.max(0, Math.min(1, (x * dx + y * dy) / (len * len)));
			nearest = Math.min(nearest, Math.hypot(x - u * dx, y - u * dy));
		}
		gap = Math.min(gap, inside ? -nearest : nearest);
	}
	if (gap <= -2.25)
		return k === 8 || k === 9 || k === 18
			? ""
			: "Land tower • move off the molten plastic";
	if (gap < 2.3 + footprint(k) - 2.45)
		return "Keep the entire base inside or outside the pool";
	return k === 18
		? "Submersible • place in molten plastic"
		: k === 8
			? "Melt Pump • place in molten plastic"
			: "";
}
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function fits(
	p: Point,
	others: (Point & { k?: number })[],
	map = 0,
	k?: number,
) {
	const radius = footprint(k),
		extra = radius - 2.45;
	return (
		!maps[map].blocked?.some(
			([l, t, r, b]) =>
				Math.hypot(
					Math.max(0, l - p.x, p.x - r),
					Math.max(0, t - p.y, p.y - b),
				) <
				2.3 + extra,
		) &&
		p.x >= 5 + extra &&
		!(p.x < 22 + extra && p.y > 26 - extra && p.y < 44 + extra) &&
		p.x <= 115 - extra &&
		p.y >= 12 + extra &&
		p.y <= 68 - extra &&
		!(p.x < 23 + extra && p.y > 55 - extra) &&
		!(p.x > 102 - extra && p.y > 58 - extra) &&
		!(p.x < 16 + extra && p.y < 22 + extra) &&
		!maps[map].route.some((q) => dist(p, q) < 4.05 + extra) &&
		!others.some((q) => dist(p, q) < radius + footprint(q.k))
	);
}
