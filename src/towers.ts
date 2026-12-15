import { milestones } from "./catalog";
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
		"",
		"",
		"",
		"",
		"",
		"Print Farm",
		"Polymer Submersible",
		"Extrusion Cannon",
	],
	cost = [
		150, 300, 200, 550, 250, 350, 375, 500, 325, 400, 425, 425, 0, 0, 0, 0, 0,
		650, 375, 325,
	];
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
export type Tower = ReturnType<typeof tower> & {
	landing?: number;
	squad?: import("./fleet").Squad;
	paid?: number;
	timers?: number[];
	counts?: number[];
	origin?: Point;
	dive?: boolean;
	nav?: number;
	way?: Point;
	reverse?: boolean;
	pressure?: number;
	material?: number;
	feed?: boolean;
	fixed?: number;
	rewind?: number;
	charge?: number;
	angle?: number;
	volley?: number;
	heat?: number;
	variant?: number;
	assist?: number;
	patrol?: Point[];
	wp?: number;
	hits?: number;
	combo?: number;
	release?: number;
	boost?: number;
	comboShots?: number;
};
export function range(t: Tower) {
	const [a, , c] = t.tiers;
	if (t.k === 17) return 25;
	if (t.k === 18 || t.k === 19)
		return (t.k === 18 ? 21 : 17) * (a ? (t.k === 18 ? 1.25 : 1.2) : 1);
	if (t.k === 13) return heroLevel(t) >= 2 ? 23 : 20;
	if (t.k === 5) return a ? 27.5 : 22;
	if (t.k === 10) return [20, 25, 25, 30, 30, 38][c];
	return (
		[17, 21.5, 15, 17, 16, 20, 18, 16, 20, 16, 18, 14, 19, 22, 17, 18, 14][
			t.k
		] +
		t.tiers[0] * 1.5
	);
}
export function spec(t: Tower) {
	const [x, y, z] = t.tiers;
	const base = { range: range(t), income: 0 };
	if (t.k === 13) {
		const l = heroLevel(t);
		return {
			...base,
			damage: l >= 16 ? 4 : 2,
			period: l >= 16 ? 10 : l >= 6 ? 19 : 24,
			pierce: l >= 14 ? 5 : l >= 4 ? 2 : 1,
		};
	}
	if (t.k === 5) return { ...base, damage: 0, period: 60, pierce: 0 };
	if (t.k === 10)
		return {
			...base,
			damage: x ? 4 : 2,
			period: y >= 2 ? 78 : 105,
			pierce: y >= 3 ? 2 ** (y - 2) : z === 5 ? 2 : 1,
		};
	if (t.k === 17)
		return {
			...base,
			damage: [1, 1, 2, 9, 22, 150][x] * (y >= 2 ? 2 : 1),
			period: y >= 2 ? 14 : 24,
			pierce: 1,
		};
	if (t.k === 18)
		return {
			...base,
			damage: 3 * [1, 2, 3, 5, 9, 24][z] * [1, 1, 1, 2, 3, 7][y],
			period: [30, 23, 23, 19, 16, 9][y],
			pierce: y === 5 ? 8 : y >= 4 ? 4 : y >= 2 ? 2 : 1,
		};
	if (t.k === 19)
		return {
			...base,
			damage:
				[4, 8, 12, 30, 75, 260][z] *
				[1, 1, 1, 2, 4, 9][y] *
				(x === 5 ? 6 : x === 4 ? 2 : 1),
			period: x >= 3 ? (y ? 4 : 6) : y ? 32 : 42,
			pierce: x >= 4 ? 8 : z >= 3 ? 3 + z : 1,
		};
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
	{ name: "Damage", ids: [0, 1, 17, 18, 19] },
	{ name: "Control", ids: [10] },
	{ name: "Support", ids: [5] },
	{ name: "Economy", ids: [3] },
];
export const roles = [
	"Rapid multi-hit rivets",
	"Heat builds against plating",
	"Chills and cracks plates",
	"4× footprint • Hover or tap filament curls to collect 20 g per poop",
	"Slows groups with sticky resin",
	"Reveals clear and cloaked hulls for 4s • scan every 2s",
	"Weakens armour for nearby attacks",
	"4× footprint • Generates filament and pays a round bonus",
	"Liquid only • molten jets heat armoured hulls",
	"Land or liquid • nearby towers detect clear hulls and penetrate plates",
	"Relocate Benchys • Heavy Freight grabs XL • Goliath adds Industrial",
	"Double damage to slowed, frozen or marked hulls within a burst.",
	"",
	"",
	"",
	"",
	"",
	"Prints robots • 4× floor area • drag rally flag",
	"Liquid only • patrols a molten pool",
	"Coats hulls in burning polymer",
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
		role: "Corrupts and hijacks Benchys",
		skill: "System Crash",
		effect: "Stun nearby enemies and inject 35% corruption",
	},
	{
		name: "Tundra",
		role: "Slows groups and pauses repairs",
		skill: "Whiteout",
		effect: "Freeze the line for 2s, or 0.7s for bosses",
	},
];
export const heroLevel = (t: Tower) =>
	t.k === 13
		? Math.min(20, milestones.filter((m) => m <= t.xp).length + (t.paid ?? 0))
		: Math.min(10, 1 + Math.floor(t.xp / 4));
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
