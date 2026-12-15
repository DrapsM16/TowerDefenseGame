import { upgrades } from "./catalog";
import { yieldCount } from "./towers";
import type { Tower } from "./towers";
export const paths = [
	[
		[
			"Long reach",
			"Optical sensor",
			"Precision optics",
			"Smart targeting",
			"Eagle Eye",
			"Hits mark hulls for +50% team damage • Paint the Line reveals and marks all current hulls in range for 8s (45s cooldown)",
		],
		[
			"Fast feed",
			"Dual feed",
			"Triple feed",
			"Rotary drive",
			"Overdrive",
			"Two extra targets from volley 3 • Rapid Reload doubles feed speed for 6s (50s cooldown)",
		],
		[
			"Steel pins",
			"Hard tips",
			"Armour breaker",
			"Hydraulic ram",
			"Demolition Engine",
			"Plate breaks spray 36 damage nearby • Plate Punch doubles damage against plated targets for 8s (60s cooldown)",
		],
	],
	[
		[
			"Long focus",
			"Scanner",
			"Fine beam",
			"Hot core",
			"Solar Core",
			"Up to 13× on one target • Solar Flare starts at full focus for 5s (60s cooldown)",
		],
		[
			"Fast pulse",
			"Dual diode",
			"Rapid pulse",
			"Pulse train",
			"Prism Array",
			"Four extra beams • Mirror Field hits up to 8 more targets for 7s (55s cooldown)",
		],
		[
			"Preheat",
			"Hot end",
			"Ignition",
			"Furnace",
			"Meltdown",
			"Leave 3s burning trails • Flash Furnace doubles trail radius and damage for 6s (65s cooldown)",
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
			"4× production • +20 g per 10 nearby shells (max 120 g/wave) • Scrap Press drops 20 g per nearby hull, up to 200 g (60s cooldown)",
		],
		[
			"Inspection Module",
			"Shared scanner",
			"Machine vision",
			"Permanent ID",
			"Material Lab",
			"Activate for 2,000 g (60s cooldown, max twice/wave) + 8s double damage • +20 g/3s (max 160 g/wave)",
		],
		[
			"Bulk feed",
			"Sorting",
			"Exchange",
			"Freight",
			"Supply Chain",
			"+860 g/wave • +20 g per neighbour (max 160 g) • 20% discount • Bulk Delivery drops 40 g per nearby ally, up to 240 g (75s cooldown)",
		],
	],
	[
		[
			"Fan tip",
			"UV optics",
			"Long spray",
			"Flood jet",
			"Instant Cure",
			"Briefly immobilize every hit",
		],
		[
			"Twin pump",
			"Split valve",
			"Manifold",
			"Pressure bank",
			"Resin Lock",
			"Freeze every second hit on the same target",
		],
		[
			"Thick resin",
			"Hot mix",
			"Dense fill",
			"Hardener",
			"Sticky Primer",
			"Marked hulls take 50% more damage",
		],
	],
	[
		[
			"Wide lens",
			"Long lens",
			"Panorama",
			"Long sweep",
			"Fingerprint",
			"Identify scanned boats permanently",
		],
		[
			"Fast sweep",
			"Dual scan",
			"Triangulate",
			"Survey",
			"Floodlight",
			"Reveal neighbours within 7 units",
		],
		[
			"Tracking",
			"Tag buffer",
			"Deep tag",
			"Long trace",
			"Fault Finder",
			"Expose weak plates with maximum corrosion",
		],
	],
	[
		[
			"Field ring",
			"IR receiver",
			"Long arc",
			"High voltage",
			"Polarizer",
			"Mark hulls for 50% extra damage",
		],
		[
			"Capacitor",
			"Fast charge",
			"Pulse bank",
			"Arc burst",
			"Magnetic Brake",
			"Slow targets for 2.7 seconds",
		],
		[
			"Etch",
			"Oxidize",
			"Rust field",
			"Pitting",
			"Disassembler",
			"Remove all plating on contact",
		],
	],
	[
		[
			"Intake",
			"Wide hopper",
			"Feed rack",
			"Bulk loader",
			"Assembly Line",
			"Earn 3 extra grams per nearby machine (max 8) per cycle",
		],
		[
			"Motor",
			"Fast axle",
			"Gear train",
			"Turbo",
			"Flywheel",
			"Run seven times faster than base speed",
		],
		[
			"Cutoffs",
			"Sorting tray",
			"Regrind",
			"Re-extrude",
			"Night Shift",
			"Raise the base wave bonus from 12 to 150 g",
		],
	],
	[
		[
			"Intake",
			"Heat sensor",
			"High reach",
			"Pressure riser",
			"Heat Signature",
			"Mark hits for 50% more damage",
		],
		[
			"Piston",
			"Twin screw",
			"Recirculate",
			"Fast flow",
			"Tar Surge",
			"Slow every hull struck",
		],
		[
			"Hot tip",
			"Alloy cup",
			"Dense melt",
			"Heat bloom",
			"Slag Breaker",
			"Apply maximum plate corrosion",
		],
	],
	[
		[
			"Long mast",
			"Antenna",
			"Repeater",
			"High gain",
			"Trace Network",
			"Allied hits permanently identify clear hulls",
		],
		[
			"Sync clock",
			"Parallel bus",
			"Fast link",
			"Overclock",
			"Surge Router",
			"Every fifth allied volley deals double damage",
		],
		[
			"Plate scan",
			"Flaw map",
			"Fault link",
			"Deep scan",
			"Shared Fracture",
			"All linked attacks deal 60% more damage",
		],
	],
	[
		[
			"Long boom",
			"Optical clutch",
			"Reach arm",
			"Gantry",
			"Lockdown",
			"Freeze each catch for 2 seconds",
		],
		[
			"Fast spool",
			"Twin hook",
			"Triplex",
			"Cable bank",
			"Dragnet",
			"Grab four extra hulls at once",
		],
		[
			"Weighted claw",
			"Crimp",
			"Vice",
			"XL Claw",
			"Industrial Winch",
			"Grabs XL and Industrial Benchys • +50% allied damage for 5s",
		],
	],
	[
		[
			"Wide baffle",
			"Optical trigger",
			"Deep wave",
			"Resonator",
			"Aftershock",
			"Mark every hit for 3s of +50% allied damage",
		],
		[
			"Rebound",
			"Twin piston",
			"Rapid ram",
			"Oscillator",
			"Seismic Ring",
			"Hit every visible hull in range",
		],
		[
			"Heavy die",
			"Steel face",
			"Impact block",
			"Piledriver",
			"Shatter Press",
			"Deal 4× damage to slowed, frozen or marked targets instead of 2×",
		],
	],
];
for (const [id, rows] of Object.entries(upgrades))
	paths[+id] = rows.map((row) => [
		...row.map((s) => s.split("|")[0]),
		row[4].split("|")[1],
	]);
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
	if (upgrades[t.k]) return upgrades[t.k][p][Math.min(4, n)].split("|")[1];
	if (t.k === 10 && p === 2 && n === 3)
		return "Grabs Benchy XL • heavier hulls still immune";
	if (t.k >= 10 && n < 4)
		return [
			n === 1
				? "Longer reach • detects clear + cloak"
				: n >= 2
					? "More range and damage"
					: "Longer range",
			"Faster cycles and one extra target",
			"More damage • extra target every second tier",
		][p];
	if (t.k === 9 && n < 4)
		return [
			"Extend shared detection & plate penetration",
			"Increase linked fire rate by 9%",
			"Increase linked armour multiplier by 0.5",
		][p];
	if (t.k === 8 && n < 4)
		return [
			n === 1 ? "Detect clear PETG" : "Increase molten jet reach",
			"Faster pump and more targets",
			"Increase impact and plate heating",
		][p];
	if (t.k === 3 && n < 4)
		return [
			n === 3
				? "Four more poops per wave and longer reach"
				: "One more poop per wave and longer reach",
			"Faster drops • " +
				[
					"reveal clear + cloak",
					"12% ally boost",
					"18% ally boost",
					"permanent ID",
				][n],
			n === 3 ? "Four more poops per wave" : "One more poop per wave",
		][p];
	if (t.k >= 4 && n < 4)
		return (
			[
				[
					"Wider spray and longer slow",
					"Spray more targets faster",
					"Heavier resin hits",
				],
				[
					"Longer shared detection",
					"Scan more hulls faster",
					"Extend the damage mark",
				],
				[
					"Increase arc range",
					"Charge faster and chain farther",
					"Increase corrosion and damage",
				],
				[
					"Boost output and round bonus",
					"Shorter winding cycle",
					"More filament per cycle",
				],
			][t.k - 4][p] +
			(n === 1 && p === 0 && (t.k === 4 || t.k === 6)
				? " • Detect clear + cloak"
				: "")
		);
	if (n < 4 && (t.k === 0 || t.k === 1)) {
		const laser = t.k === 1;
		return [
			["Extend reach", "Detect clear PETG and cloaked Benchys",
				laser ? "Repeated hits build focus up to +20% damage" : "Every fifth volley marks its first target for 1s (+50% team damage)",
				laser ? "Focus builds to +40% damage" : "Every third volley marks its first target for 1.5s"],
			["Faster cycling and one extra target", "Faster cycling and a second extra target",
				laser ? "Secondary beams deal +10% damage" : "Sustained fire adds one target from volley 5",
				laser ? "Secondary beams deal +20% damage" : "One extra target from volley 3"],
			laser ? ["Increase damage and plate heating", "Heat plates faster and hit an extra target", "Fully heated plates take +20% beam damage", "Fully heated plates take +40% beam damage"] :
				["Double base impact", "Extra target and heavier impacts", "Pierce armour for 3× plate damage", "3× plate damage and briefly slow unarmoured non-boss hulls"],
		][p][n];
	}
	if (n === 1 && p === 0 && t.k !== 3)
		return "Detect clear PETG and cloaked Benchys";
	if (p === 2 && n === 2 && t.k === 0)
		return "Armour piercing • 3× damage to plates";
	if (p === 2 && n === 1 && t.k === 2)
		return "Corrode plates and delay self-repair";
	if (n >= 4) return paths[t.k][p][5];
	if (p === 0)
		return n === 0
			? "Longer range • detection at tier 2"
			: "Longer range and higher damage";
	if (p === 1)
		return t.k === 2 && n === 2
			? "Freeze every third hit on one target"
			: "Faster attacks and more targets";
	return t.k === 1
		? "More damage and faster plate heating"
		: "Increase impact damage";
}
export function capability(t: Tower, hub = false) {
	const [a, b, c] = t.tiers,
		k = t.k;
	if (k === 5) return "Scans all in range every 2s • reveals clear + cloak";
	if (upgrades[k])
		return `${(k === 17 || k === 10 ? b >= 1 : a >= 2) || hub ? "Detects clear + cloak" : "No hidden detection"} · ${k === 10 ? (c >= 2 ? "Heavy cable" : "Limited lift") : (k === 17 ? a : c) >= 2 || hub ? "Armour piercing" : "Reduced vs plates"}`;
	if (k === 9)
		return `Allies in range • Clear + cloak detection · Armour damage ×${2 + c * 0.5}`;
	if (k === 3)
		return `${yieldCount(t)} × 20 g per wave • ${b >= 4 ? "Permanent shared detection" : b ? "Shared clear + cloak detection for 3s" : "No detection"} · No attack`;
	if (k === 7) return "Income only · No detection or armour damage";
	if (k === 5)
		return (
			"Reveals clear + cloaked targets · " +
			(c === 5 ? "Corrodes armour" : "No direct armour damage")
		);
	const detect =
		a >= 2
			? "Detects clear + cloak"
			: hub
				? "Hub detects clear + cloak"
				: "Cannot detect clear or cloak";
	const plate =
		k === 0
			? c >= 3
				? "Armour piercing ×3"
				: "Reduced armour damage ×0.5"
			: k === 1 || k === 8
				? "Heats armour on hit"
				: k === 6 || (k === 2 && c >= 2)
					? c === 5
						? "Strips all armour"
						: "Corrodes armour"
					: "Reduced armour damage ×0.7";
	return [
		k === 10
			? `Pull once • ${c === 5 ? "XL + Industrial" : c === 4 ? "Benchy XL" : "bosses immune"} • slows on landing`
			: k === 11
				? `Burst • ${c === 5 ? 4 : 2}× vs slow, freeze or mark`
				: "",
		detect,
		plate,
		hub ? "Hub boosts armour damage" : "",
		k === 2 || k === 4 || (k === 6 && b === 5)
			? "Pauses repair while slowed"
			: "",
	]
		.filter(Boolean)
		.join(" · ");
}
