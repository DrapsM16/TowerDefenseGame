import type { Point } from "./map";
export const names = [
		"Riveter",
		"Laser Cutter",
		"Coolant Sprayer",
		"Filament Recycler",
	],
	cost = [150, 300, 200, 450];
export const modes = [
	"First",
	"Last",
	"Strongest",
	"Weakest",
	"Closest",
	"Fastest",
	"Armoured",
	"Boss",
	"Cluster",
];
export function tower(p: Point, k: number, id: number) {
	return {
		...p,
		left: 0,
		duration: 0,
		path: -1,
		price: 0,
		id,
		k,
		spent: cost[k],
		tiers: [0, 0, 0],
		mode: 0,
		cool: 0,
		damage: 0,
		xp: 0,
		kills: 0,
		aim: 0,
		cd: 0,
		active: 0,
		focus: -1,
		chain: 0,
	};
}
export type Tower = ReturnType<typeof tower>;
export function range(t: Tower) {
	return [17, 22, 14, 17][t.k] + t.tiers[0] * 1.5;
}
