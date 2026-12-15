// Short procedural one-shots. Frequency sweep, noise and transients define each machine.
const patches = [
	[730, 108, 0.087, 0.34, 0.13], // impact
	[1640, 255, 0.14, 0, 0.09], // cutter
	[2250, 735, 0.17, 0.87, 0.05], // compressed spray
	[365, 610, 0.125, 0.17, 0.12], // filament drop
	[142, 487, 0.14, 0.07, 0.25], // sticky pop
	[885, 1580, 0.105, 0, 0.035], // scan
	[314, 117, 0.152, 0.16, 0.68], // induction buzz
	[172, 245, 0.18, 0.27, 0.26], // winding
	[244, 58, 0.204, 0.38, 0.32], // molten jet
	[464, 925, 0.155, 0, 0.11],
	[140, 1060, 0.29, 0.21, 0.41],
	[168, 39, 0.26, 0.16, 0.74],
	[380, 49, 0.19, 0.21, 0.8],
	[1200, 1730, 0.096, 0.05, 0.58],
	[2830, 730, 0.22, 0.35, 0.14], // relay
	[250, 550, 0.1, 0.2, 0.1],
	[960, 560, 0.1, 0.3, 0.1],
	[445, 116, 0.11, 0.19, 0.4],
	[270, 980, 0.16, 0.05, 0.2],
	[330, 62, 0.2, 0.38, 0.25],
];
export function samples(k: number, tiers: number[], rate: number) {
	const [a, b, c] = tiers,
		[high, low, duration, noise, harmonic] =
			k === 17 && a >= 3
				? [145, 42, 0.2, 0.38, 0.6]
				: k === 17 && b >= 3
					? [1320, 550, 0.09, 0, 0.12]
					: patches[k];
	const len = (duration * (1 + c * 0.09)) / (1 + b * 0.07);
	const data = new Float32Array(Math.ceil(rate * (len + 0.08)));
	let seed = 51 + k;
	for (let echo = 0; echo < 1 + Number(b >= 2) + Number(b === 5); echo++) {
		let phase = 0,
			previous = 0;
		const offset = Math.floor(echo * rate * (0.04 - b * 0.003));
		for (let i = 0; i < len * rate; i++) {
			const t = i / rate,
				u = t / len;
			const hz =
				((low + (high - low) * (1 - u) ** (k === 0 ? 6 : 2)) *
					(1 + a * 0.085 + b * 0.032)) /
				(1 + c * 0.115);
			phase += (Math.PI * 2 * hz) / rate;
			seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
			const n = seed / 2147483648 - 1;
			const hiss = k === 2 ? (n - previous) * 0.6 : n;
			previous = n;
			const body =
				Math.sin(phase) +
				harmonic * Math.sin(phase * (2.03 + c * 0.15)) +
				a * 0.042 * Math.sin(phase * 3.1);
			const attack = Math.min(1, t * 650),
				tail = (1 - u) ** (k === 2 ? 1.25 : 2.2);
			data[offset + i] +=
				(body * (1 - noise) +
					noise * hiss +
					(c === 5 ? 0.17 * Math.sin(0.5 * phase) : 0)) *
				attack *
				tail *
				(echo ? 0.3 : 1);
		}
	}
	return data;
}
