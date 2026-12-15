import type { Tower } from "./towers";
export const paths = [
	[
		[
			"Long reach",
			"Optical sensor",
			"Precision optics",
			"Smart targeting",
			"Eagle Eye",
			"Mark targets for +50% team damage",
		],
		[
			"Fast feed",
			"Dual feed",
			"Triple feed",
			"Rotary drive",
			"Overdrive",
			"Sustained fire opens two extra heads",
		],
		[
			"Steel pins",
			"Hard tips",
			"Armour breaker",
			"Hydraulic ram",
			"Demolition Engine",
			"Broken plates burst into shrapnel",
		],
	],
	[
		[
			"Long focus",
			"Scanner",
			"Fine beam",
			"Hot core",
			"Solar Core",
			"Ramp up on one target",
		],
		[
			"Fast pulse",
			"Dual diode",
			"Rapid pulse",
			"Pulse train",
			"Prism Array",
			"Split into four extra beams",
		],
		[
			"Preheat",
			"Hot end",
			"Ignition",
			"Furnace",
			"Meltdown",
			"Leave burning trails",
		],
	],
	[
		[
			"Wide jet",
			"Thermal sensor",
			"Deep chill",
			"Cryogenics",
			"Absolute Zero",
			"Active • freeze the whole line",
		],
		[
			"Twin jets",
			"Wide mist",
			"Ice crystals",
			"Cold front",
			"Flash Freeze",
			"Frozen kills freeze neighbours",
		],
		[
			"Cold snap",
			"Etching",
			"Reactive gel",
			"Solvent",
			"Brittle Point",
			"Strip armour and amplify impacts",
		],
	],
	[
		[
			"Recovery",
			"Rewinder",
			"Reclaim",
			"Refinery",
			"Closed Loop",
			"Recover 3 g per nearby kill",
		],
		[
			"Inspection Module",
			"Shared scanner",
			"Machine vision",
			"Permanent ID",
			"Material Lab",
			"Active • double nearby damage for 8s",
		],
		[
			"Bulk feed",
			"Sorting",
			"Exchange",
			"Freight",
			"Supply Chain",
			"20% off nearby builds and upgrades",
		],
	],
];
export const unlock = [100, 350, 1250, 4500, 15000];
export function allowed(t: Tower, p: number) {
	return (
		p >= 0 &&
		p < 3 &&
		t.tiers[p] < 5 &&
		(t.tiers[p] > 0 || t.tiers.filter(Boolean).length < 2) &&
		(t.tiers[p] !== 2 || Math.max(...t.tiers) < 3)
	);
}
export function details(t: Tower, p: number) {
	const n = t.tiers[p];
	if (n === 1 && p === 0 && t.k !== 3) return "Detect clear PETG in range";
	if (t.k === 3 && p === 1 && n < 4)
		return [
			"Shared scanning • 3s memory",
			"Faster cycles and +12% team damage",
			"Faster cycles and +18% team damage",
			"Permanently identify clear hulls",
		][n];
	if (p === 2 && n === 2 && t.k === 0) return "Triple damage to plating";
	if (p === 2 && n === 1 && t.k === 2)
		return "Corrode plates and delay reprinting";
	return n >= 4
		? paths[t.k][p][5]
		: t.k === 3
			? [
					"Increase output & radius",
					"Faster income + nearby damage",
					"Increase output",
				][p]
			: ["Range, detection at 2 & power", "Faster firing", "Increase damage"][
					p
				];
}
