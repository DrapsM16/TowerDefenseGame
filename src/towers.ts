import type { Point } from "./map";
export const names = [
		"Riveter",
		"Laser Cutter",
		"Coolant Sprayer",
		"Filament Recycler",
		"Resin Jet",
		"LiDAR",
		"Flux Coil",
		"Spool Mill",
	],
	cost = [150, 300, 200, 450, 250, 275, 375, 500];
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
	return [17, 22, 14, 17, 16, 21, 18, 16][t.k] + t.tiers[0] * 1.5;
}
export function spec(t: Tower) {
	const [a, b, c] = t.tiers;
	const damage =
		[1, 2, 1, 0, 1, 0, 1, 0][t.k] *
		[1, 2, 3, 5, 9, 19][c] *
		[1, 1, 1, 1.5, 3, 7][a];
	const period =
		t.k === 3
			? [150, 138, 126, 110, 95, 80][b]
			: Math.max(
					2,
					Math.round(
						[20, 25, 38, 150, 32, 42, 35, 210][t.k] /
							[1, 1.35, 1.85, 2.6, 4, 7][b],
					),
				);
	return {
		damage,
		period,
		range: range(t),
		pierce:
			[2, 3, 5, 0, 4, 3, 3, 0][t.k] +
			(t.k === 3 || t.k === 7 ? 0 : Math.floor(c / 2) + b),
		income:
			t.k === 7
				? 8 + a * 2 + c * 4
				: t.k === 3
					? [6, 9, 13, 21, 35, 60][a] + c * 3
					: 0,
	};
}

export const categories = [
	{ name: "Damage", ids: [0, 1] },
	{ name: "Control", ids: [2, 4] },
	{ name: "Support", ids: [5, 6] },
	{ name: "Economy", ids: [3, 7] },
];
export const roles = [
	"Rapid multi-hit rivets",
	"Heat builds against plating",
	"Chills and cracks plates",
	"Income and shared scanning",
	"Slows groups with sticky resin",
	"Reveals clear hulls and marks targets for +50% damage",
	"Weakens armour for nearby attacks",
	"Generates filament and pays a round bonus",
];
