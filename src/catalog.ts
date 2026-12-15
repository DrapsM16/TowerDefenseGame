// The original save format reserves 12–16 for heroes and deployable fixtures.
export const roster = [0, 1, 17, 18, 19, 10, 5, 3];
export const prices: Record<number, number[][]> = {
	5: [
		[175, 350, 1450, 5500, 42000],
		[200, 450, 1800, 7500, 48000],
		[225, 500, 2000, 8500, 55000],
	],
	10: [
		[200, 450, 1750, 6500, 38000],
		[225, 400, 1500, 5500, 32000],
		[250, 500, 2200, 9500, 52000],
	],
	17: [
		[250, 450, 1800, 6500, 65000],
		[200, 400, 1500, 5500, 45000],
		[175, 500, 1250, 4500, 30000],
	],
	18: [
		[150, 350, 1350, 5500, 36000],
		[175, 425, 1700, 6500, 48000],
		[200, 450, 1850, 7500, 52000],
	],
	19: [
		[150, 350, 1650, 6500, 48000],
		[175, 400, 1850, 7500, 42000],
		[200, 475, 2100, 8500, 62000],
	],
};
export const upgrades: Record<number, string[][]> = {
	17: [
		[
			"Reinforced Chassis|Double robot health",
			"Hydraulic Claws|Stronger melee and armour piercing",
			"Mech Fusion|Rebuild as one dual-cannon mech",
			"Siege Protocol|Briefly intercept Benchy XL",
			"Titan Forge|Shoulder turret and Seismic Slam",
		],
		[
			"Optical Sensors|Detect clear and cloaked hulls",
			"Pulse Emitters|Faster, stronger shots",
			"Flight Conversion|Drones patrol beyond the flag",
			"Target Network|Mark for +50% damage",
			"Sky Command|Carrier launches interceptors • Air Superiority",
		],
		[
			"Rapid Extrusion|30% faster printing",
			"Expanded Plate|Four robot slots",
			"Assembly Conveyor|Rapid delivery to the flag",
			"Closed Loop|Auto scrap and field repairs",
			"The Hive|Walking mini-bot factory • Swarm Surge",
		],
	],
	18: [
		[
			"Extended Periscope|+25% range",
			"Active Sonar|Detect modified hulls while surfaced",
			"Hydrophone Array|Submerged sonar slows enemies by 20%",
			"Acoustic Resonance|Pulses deal damage, stop repairs and expose plates",
			"The Abyss|Relay sonar via submerged allies • +25% damage • Sonic Implosion",
		],
		[
			"Pressurized Tubes|30% faster firing",
			"Twin Launchers|Two torpedoes",
			"Guided Polymer|Homing torpedoes retarget lost hulls",
			"Missile Battery|Four missiles with splash",
			"Leviathan|Eight tubes • Wolfpack buffs fleet • Saturation Strike",
		],
		[
			"Dense Polymer|Double damage",
			"Hardened Nozzles|Penetrate reinforced armour",
			"Thermal Mines|Seed the belt with proximity mines",
			"Volcanic Reactor|Leave molten deposits",
			"The Caldera|Eruptions and heat • Reactor Meltdown",
		],
	],
	19: [
		[
			"Extended Hotend|+20% range • +1s burn",
			"Thermal Imaging|Reveal modified hulls and burn hotter",
			"Continuous Extrusion|Continuous stream • fixed or automatic aim",
			"High-Flow Furnace|Piercing stream • five stacks trigger rupture",
			"The Meltdown|Sweeping torrent gains heat up to 3× • Core Overload",
		],
		[
			"Dual Gear Extruder|30% faster attacks",
			"Reinforced Feed System|Larger splash and longer coating",
			"Multi-Material System|Select PLA, TPU or PETG",
			"Compound Blending|Combine two materials",
			"The Material Laboratory|Automatic and experimental materials • Experimental Batch",
		],
		[
			"Larger Nozzle|Double impact",
			"Hardened Steel Nozzle|Penetrate plates",
			"Injection Moulding|Piercing compressed shells with knockback",
			"Hydraulic Compression|Adjust pressure • triple boss damage",
			"The Injector|Repeated hits rupture hulls • aim Maximum Injection",
		],
	],
	10: [
		[
			"Reinforced Grip|Double impact and grab medium armour",
			"Kinetic Release|Area impact",
			"Centrifugal Launcher|Impact scales with hull mass",
			"Wrecking Ball|Hits hulls along the throw and breaks plates",
			"Orbital Breaker|Chain impacts and Meteor Shower",
		],
		[
			"Optical Tracking|Detect clear and cloaked enemies",
			"Rapid Winch|35% faster cycles",
			"Dual Suspension|Two claws • hold 2s",
			"Holding Carousel|Four claws • hold 4s • +25% incoming damage",
			"The Impound|Eight claws • hold 6s • +50% damage • Lockdown",
		],
		[
			"Extended Boom|+25% reach • rewind 22 units",
			"Steel Cable|All standard plate classes • rewind 30",
			"Industrial Hoist|Heavy hulls • any upstream point in reach",
			"Heavy Freight|Grab Benchy XL",
			"Goliath Crane|Grab Industrial • resist larger bosses • Emergency Extraction",
		],
	],
	5: [
		[
			"Precision Optics|+25% scan radius",
			"Persistent Tracking|Reveal for 12s",
			"Digital Twin|Permanently identify scanned hulls",
			"Predictive Analysis|+20% damage • preview two waves",
			"Omniscience|Global reveal and +35% damage • System Breach",
		],
		[
			"Material Scanner|+30% plate damage",
			"Layer Mapping|Nearby machines pierce light and medium armour",
			"Stress Detection|15% double critical chance",
			"Fracture Mapping|25% critical chance • all standard plates",
			"Structural Failure|Triple plate and critical damage • Destructive Inspection",
		],
		[
			"Wireless Relay|+10% range",
			"Clock Sync|+15% attack speed",
			"Machine Network|Shared detection and +20% speed",
			"Central Processing|+25% speed • +15% range • cooldown reduction",
			"Factory Mainframe|+40% speed • +25% range • extra pierce • Overclock",
		],
	],
};
export const levels = [
	"Data Injection",
	"Extended Antenna",
	"System Crash",
	"Packet Splitting",
	"Backdoor Access",
	"Faster Processing",
	"Firewall Bypass",
	"Chain Infection",
	"Memory Expansion",
	"Conveyor Override",
	"Distributed Processing",
	"Malware Replication",
	"Root Access",
	"Parallel Processing",
	"Administrative Access",
	"Quantum Processor",
	"Network Infection",
	"System Instability",
	"Master Credentials",
	"Total System Takeover",
];
export const milestones = [
	0, 3, 6, 9, 13, 16, 20, 24, 28, 32, 36, 40, 45, 50, 55, 61, 67, 73, 79, 85,
];
export const skills: Record<number, string[]> = {
	0: ["Paint the Line", "Rapid Reload", "Plate Punch"],
	1: ["Solar Flare", "Mirror Field", "Flash Furnace"],
	3: ["Scrap Press", "Material Lab", "Bulk Delivery"],
	5: ["System Breach", "Destructive Inspection", "Overclock Protocol"],
	10: ["Meteor Shower", "Factory Lockdown", "Emergency Extraction"],
	17: ["Seismic Slam", "Air Superiority", "Swarm Surge"],
	18: ["Sonic Implosion", "Saturation Strike", "Reactor Meltdown"],
	19: ["Core Overload", "Experimental Batch", "Maximum Injection"],
};
export const variants: Record<number, string[]> = {
	0: ["Spotter Battery", "Precision Driver", "Tracking Rotor", "Steel Cyclone", "Survey Hammer", "Impact Drum"],
	1: ["Pulsed Sun", "Thermal Lens", "Scanning Prism", "Hot Splitter", "Spectral Furnace", "Pulse Kiln"],
	3: ["Optical Recovery", "Bulk Recovery", "Field Lab", "Batch Lab", "Regional Freight", "Inspected Freight"],
	5: [
		"Spectral Analyzer",
		"Surveillance Satellite",
		"Precision Inspection",
		"Combat Processor",
		"Global Relay",
		"Industrial Command",
	],
	10: [
		"Smart Bombardier",
		"Demolition Derby",
		"Crushing Carousel",
		"Freight Depot",
		"Colossal Wrecker",
		"Precision Hoist",
	],
	17: [
		"Plasma Titan",
		"Twin Foundry",
		"Armoured Carrier",
		"Drone Swarm",
		"War Hive",
		"Cyber Hive",
	],
	18: [
		"Phantom Hunter",
		"Seismic Scanner",
		"Silent Hunter",
		"Dreadnought",
		"Thermal Observatory",
		"Magma Battery",
	],
	19: [
		"Plasma Extruder",
		"Industrial Incinerator",
		"Thermal Chemist",
		"Composite Engineer",
		"Superheated Injector",
		"Twin Injection Press",
	],
};
export function variant(k: number, tiers: number[]) {
	const p = tiers.indexOf(5),
		second = tiers.indexOf(2);
	return p < 0 || second < 0
		? ""
		: (variants[k]?.[p * 2 + Number(second === (p === 2 ? 1 : 2))] ?? "");
}
export const firmware = [
	"Inject corruption with every packet",
	"Increase detection range to 23",
	"Stun nearby hulls and inject corruption",
	"Two simultaneous targets",
	"Convert small hulls into allies",
	"Faster packet delivery",
	"Corrupt reinforced hulls",
	"Infect targets within four units",
	"Extend hijacks by 50%",
	"Reverse the conveyor for six seconds",
	"Robots transmit corruption",
	"Hijacked collisions spread infection",
	"Hijack heavy standard hulls",
	"Five simultaneous targets",
	"Briefly reverse Benchy XL",
	"Double damage and faster attacks",
	"LiDAR scans spread corruption",
	"Defeated corrupted hulls emit pulses",
	"15% more boss damage and faster cooldowns",
	"Hack the line and overclock allies for 12 seconds",
];
