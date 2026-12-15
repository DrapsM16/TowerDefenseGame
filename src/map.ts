export type Point = { x: number; y: number };
export const route: Point[] = [];
function line(x: number, y: number) {
	const a = route.at(-1) ?? { x, y },
		n = Math.round(Math.hypot(x - a.x, y - a.y) * 4);
	if (!n) route.push({ x, y });
	for (let i = 1; i <= n; i++)
		route.push({ x: a.x + ((x - a.x) * i) / n, y: a.y + ((y - a.y) * i) / n });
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
export const length = (route.length - 1) / 4;
export const at = (d: number) =>
	route[Math.max(0, Math.min(route.length - 1, Math.round(d * 4)))];
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function fits(p: Point, others: Point[]) {
	return (
		p.x >= 5 &&
		!(p.x < 22 && p.y > 26 && p.y < 44) &&
		p.x <= 115 &&
		p.y >= 12 &&
		p.y <= 68 &&
		!(p.x < 23 && p.y > 55) &&
		!(p.x > 102 && p.y > 58) &&
		!(p.x < 16 && p.y < 22) &&
		!route.some((q) => dist(p, q) < 4.05) &&
		!others.some((q) => dist(p, q) < 4.9)
	);
}
