import waves from "./waves.json";
export const kinds = [
	"Red",
	"Blue",
	"Green",
	"Yellow",
	"Purple",
	"Carbon",
	"Nylon",
	"Composite",
	"Rainbow",
	"High-Infill",
	"Benchy XL",
	"Industrial Benchy",
	"Dreadnought",
	"Motherprint",
];
export const paints = [
	"f53c45",
	"2382ff",
	"41ce54",
	"ffdb18",
	"ae59ff",
	"282438",
	"fafbee",
	"ff8221",
	"ff669e",
	"be7540",
	"dc3043",
	"dda433",
	"5365cb",
	"c846ee",
];
export const hull = [1, 1, 1, 1, 1, 1, 1, 2, 3, 12, 400, 2000, 10000, 40000];
export const speeds = [
	1, 1.2, 1.4, 1.8, 2.2, 1.5, 1.6, 1.8, 2, 1.4, 0.55, 0.48, 0.44, 0.39,
];
export const contents = [
	[],
	[0],
	[1],
	[2],
	[3],
	[4, 4],
	[4, 4],
	[5, 6],
	[7, 7],
	[8, 8],
	[9, 9, 9, 9],
	[10, 10, 10],
	[11, 11, 11],
	[12, 12, 12, 12],
];
export const tutorials: Record<number, string> = {
	1: "Strip every hull before shipping. Click a tower to upgrade.",
	3: "Blue peels to red. Extra damage carries through.",
	6: "Green hides two more layers.",
	9: "Yellow is fast. Rally robots at bends.",
	12: "Purple is the fastest hull.",
	15: "Carbon splits into two purple boats.",
	18: "Nylon also carries two purple boats.",
	21: "Healing • Glitch interrupts repairs at 75% corruption.",
	24: "Clear PETG • research Optical Sensor, LiDAR or Thermal Imaging.",
	28: "Reinforced • use piercing, heat or chemical effects.",
	32: "Composite carries Carbon and Nylon.",
	35: "Rainbow splits into two Composite boats.",
	38: "High-Infill has a tough outer shell.",
	40: "XL launches reinforcements at each quarter.",
	45: "Watch for stacked modifiers.",
	60: "Industrial replaces broken plating.",
	80: "Dreadnought cloaks. Check scanner coverage.",
	100: "Motherprint prints reinforcements.",
};
export function scaling(w: number) {
	const table = [
		[100, 1, 1],
		[120, 1.5, 1.1],
		[150, 3, 1.3],
		[200, 8, 1.6],
		[300, 25, 2],
		[500, 100, 3],
	];
	if (w <= 100) return [1, 1];
	for (let i = 1; i < table.length; i++) {
		const [x, h, s] = table[i],
			[a, b, c] = table[i - 1];
		if (w <= x)
			return [
				b + ((h - b) * (w - a)) / (x - a),
				c + ((s - c) * (w - a)) / (x - a),
			];
	}
	return [100 * (w / 500) ** 3, 3 + Math.log(w / 500)];
}
export function pack(k: number, m = "") {
	return (
		k +
		(m.includes("C") ? 100 : 0) +
		(m.includes("R") ? 200 : 0) +
		1000 * (["L", "M", "H", "I"].findIndex((x) => m.includes(x)) + 1)
	);
}
export function groups(w: number, seed: number) {
	let s = seed ^ w;
	const rnd = () => {
		s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
		return s / 4294967296;
	};
	const row =
		waves[w - 1] ??
		Array.from(
			{ length: Math.min(12, 4 + Math.floor((w - 100) / 25)) },
			(_, i) => {
				const k = i === 0 && w % 10 === 0 ? 13 : 7 + Math.floor(rnd() * 6);
				return (
					k +
					(rnd() < 0.45 ? "C" : "") +
					(rnd() < 0.38 ? "R" : "") +
					(rnd() < 0.6 ? "I" : "") +
					":" +
					(k >= 10 ? 1 + Math.floor(rnd() * 3) : 10 + Math.floor(rnd() * 16))
				);
			},
		).join(" ");
	return row.split(" ").map((str) => {
		const [unit, count] = str.split(":"),
			k = parseInt(unit, 10),
			mods = unit.replace(/[0-9]/g, "");
		return { k, mods, count: Number(count), code: pack(k, mods) };
	});
}
