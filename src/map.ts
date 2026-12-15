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
function belt(nodes: number[][]) {
	const points: Point[] = [];
	for (const [x, y] of nodes) line(x, y, points);
	return points;
}
export const maps = [
	{
		name: "Workbench",
		floor: ["73b8b2", "78bbb4", "76b9b3"],
		route,
		pools: [
			[73, 35, 4],
			[98, 47, 7],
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
			[40, 37, 7],
			[65, 28, 6],
			[85, 26, 7],
			[86, 52, 10],
		],
	},
	{
		name: "Switchyard",
		floor: ["7b89b2", "808eb6", "7f8db4"],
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
			[34, 34, 4],
			[58, 50, 7],
			[92, 55, 7],
		],
	},
	{
		name: "Core Foundry",
		floor: ["789795", "809c99", "7e9997"],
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
			[36, 30, 5],
			[52, 30, 5],
			[80, 28, 5],
			[60, 62, 4],
		],
	},
];
export const length = (route.length - 1) / 4;
export const at = (d: number, map = 0) => {
	const r = maps[map].route;
	return r[Math.max(0, Math.min(r.length - 1, Math.round(d * 4)))];
};
export function terrain(p: Point, map: number, k: number) {
	const gap = Math.min(
		...maps[map].pools.map(([x, y, r]) => Math.hypot(x - p.x, y - p.y) - r),
	);
	if (gap <= -2.25)
		return k === 8 || k === 9 ? "" : "Land tower • move off the molten plastic";
	if (gap < 2.3) return "Keep the entire base inside or outside the pool";
	return k === 8 ? "Melt Pump • place in molten plastic" : "";
}
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function fits(p: Point, others: Point[], map = 0) {
	return (
		p.x >= 5 &&
		!(p.x < 22 && p.y > 26 && p.y < 44) &&
		p.x <= 115 &&
		p.y >= 12 &&
		p.y <= 68 &&
		!(p.x < 23 && p.y > 55) &&
		!(p.x > 102 && p.y > 58) &&
		!(p.x < 16 && p.y < 22) &&
		!maps[map].route.some((q) => dist(p, q) < 4.05) &&
		!others.some((q) => dist(p, q) < 4.9)
	);
}
