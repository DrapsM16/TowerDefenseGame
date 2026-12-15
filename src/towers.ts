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
		"Melt Pump",
		"Signal Hub",
		"Grappler",
		"Sonic Press",
	],
	cost = [150, 300, 200, 550, 250, 275, 375, 500, 325, 400, 350, 425];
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
		spent: cost[k] ?? 0,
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
export type Tower = ReturnType<typeof tower> & { landing?: number };
export function range(t: Tower) {
	return (
		[17, 21.5, 15, 17, 16, 20, 18, 16, 20, 16, 18, 14, 19, 22, 17, 18, 14][
			t.k
		] +
		t.tiers[0] * 1.5
	);
}
export function spec(t: Tower) {
	if (t.k >= 12 && t.k < 15) {
		const level = heroLevel(t),
			i = t.k - 12;
		return {
			range: range(t),
			damage: [2, 1, 1][i] * (1 + level * 0.45),
			period: [29, 21, 37][i] - level,
			pierce: [1, 2, 4][i] + Math.floor(level / 3),
			income: 0,
		};
	}
	const [a, b, c] = t.tiers;
	const damage =
		[1, 2, 1, 0, 1, 0, 1, 0, 3, 0, 1, 3][t.k] *
		[1, 2, 3, 5, 9, 19][c] *
		[1, 1, 1, 1.5, 3, 7][a];
	const period =
		t.k === 3
			? [120, 96, 75, 55, 38, 25][b]
			: Math.max(
					2,
					Math.round(
						[20, 25, 38, 150, 32, 42, 35, 210, 42, 30, 90, 48][t.k] /
							[1, 1.35, 1.85, 2.6, 4, 7][b],
					),
				);
	return {
		damage,
		period,
		range: range(t),
		pierce:
			[2, 3, 5, 0, 4, 3, 3, 0, 4, 0, 1, 4][t.k] +
			(t.k === 9 || t.k === 3 || t.k === 7 ? 0 : Math.floor(c / 2) + b),
		income: t.k === 7 ? 8 + a * 2 + c * 4 : t.k === 3 ? yieldCount(t) * 20 : 0,
	};
}

export const categories = [
	{ name: "Damage", ids: [0, 1, 8, 11] },
	{ name: "Control", ids: [2, 4, 10] },
	{ name: "Support", ids: [5, 6, 9] },
	{ name: "Economy", ids: [3, 7] },
];
export const roles = [
	"Rapid multi-hit rivets",
	"Heat builds against plating",
	"Chills and cracks plates",
	"4× footprint • Hover or tap filament curls to collect 20 g per poop",
	"Slows groups with sticky resin",
	"Reveals clear hulls and marks targets for +50% damage",
	"Weakens armour for nearby attacks",
	"4× footprint • Generates filament and pays a round bonus",
	"Liquid only • molten jets heat armoured hulls",
	"Land or liquid • nearby towers detect clear hulls and penetrate plates",
	"Choose a drop point • Claw T4 grabs XL, T5 adds Industrial",
	"Double damage to slowed, frozen or marked hulls within a burst.",
];
export const heroes = [
	{
		name: "Forge",
		role: "Triple damage to armour",
		skill: "Overheat",
		effect: "Triple attack damage for 6s",
	},
	{
		name: "Glitch",
		role: "Detects and reveals clear or cloaked hulls",
		skill: "Trace",
		effect:
			"Permanently reveal and mark all current enemies for 8s of bonus damage",
	},
	{
		name: "Tundra",
		role: "Slows groups and pauses repairs",
		skill: "Whiteout",
		effect: "Freeze the line for 2s, or 0.7s for bosses",
	},
];
export const heroLevel = (t: Tower) => Math.min(10, 1 + Math.floor(t.xp / 4));
// Passive machines use the idle chain counter for completed production rounds.
export function yieldCount(t: Tower) {
	const [a, b, c] = t.tiers,
		investment = a + b + c;
	const maturity =
		Number(t.chain >= 3) +
		Number(investment >= 2 && t.chain >= 8) +
		Number(investment >= 4 && t.chain >= 15) +
		2 * Number(investment >= 5 && t.chain >= 25);
	const capacity = Math.max(a, c);
	return (
		(1 + Math.min(a, 4) + Math.min(c, 4) + maturity + (capacity >= 4 ? 3 : 0)) *
			(a === 5 ? 4 : 1) +
		(c === 5 ? 43 : 0)
	);
}
