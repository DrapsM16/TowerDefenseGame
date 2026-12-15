import type { Game } from "./sim";
type Bus = "destruction" | "music" | "effects" | "ambient" | "ui";
export const prefs = {
	destruction: 50,
	shots: 40,
	autoPause: false,
	chatter: true,
	music: 30,
	effects: 45,
	ambient: 15,
	ui: 35,
	motion: false,
	low: false,
};
try {
	Object.assign(prefs, JSON.parse(localStorage.getItem("mix") || "{}"));
} catch {}
let ctx: AudioContext | undefined,
	voices = 0,
	beat = 0,
	next = 0;
function tone(
	bus: Bus,
	hz: number,
	len: number,
	type: OscillatorType = "sine",
	end = hz,
	when = ctx?.currentTime ?? 0,
	level = 1,
) {
	if (!ctx || !prefs[bus] || voices >= 12) return;
	const c = ctx,
		t = when,
		node = c.createOscillator(),
		gain = c.createGain();
	node.type = type;
	node.frequency.setValueAtTime(hz, t);
	node.frequency.exponentialRampToValueAtTime(end, t + len);
	gain.gain.setValueAtTime(0.0001, t);
	gain.gain.linearRampToValueAtTime(0.0014 * prefs[bus] * level, t + 0.009);
	gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
	node.connect(gain).connect(c.destination);
	voices++;
	node.onended = () => {
		voices--;
		node.disconnect();
		gain.disconnect();
	};
	node.start(t);
	node.stop(t + len + 0.01);
}
function unlock() {
	ctx ??= new AudioContext();
	if (ctx.state === "suspended") void ctx.resume();
}
window.addEventListener("pointerdown", (e) => {
	unlock();
	if ((e.target as HTMLElement).closest("button"))
		tone("ui", 630, 0.08, "triangle", 930);
});
window.addEventListener("keydown", unlock);
export function sound(name: string, layer = 0) {
	const notes: Record<string, number> = {
		peel: 680 - layer * 38,
		split: 850,
		bossDown: 112,
		phase: 180,
		metal: 340,
		glass: 1240,
		repair: 410,
		scan: 710,
	};
	const hz = notes[name];
	if (hz)
		tone(
			"destruction",
			hz,
			0.11,
			name === "metal" ? "square" : "triangle",
			hz * (name === "repair" || name === "scan" ? 2 : 0.48),
		);
	if (name === "place") {
		tone("effects", 260, 0.14, "triangle", 56);
		tone("effects", 135, 0.3, "sawtooth", 490);
	}
	if (name === "done") tone("effects", 420, 0.27, "sine", 880);
	if (name === "robot") tone("effects", 192, 0.17, "triangle", 45);
	if (name === "plastic") tone("effects", 890, 0.06, "triangle", 170);
	if (name === "boss") tone("effects", 165, 0.8, "sawtooth", 300);
}
export function music(g: Game) {
	if (!ctx || document.hidden || ctx.currentTime < next) return;
	const boss = g.running && g.enemies.some((e) => e.k >= 10),
		active = g.running && !g.paused;
	next = ctx.currentTime + (boss ? 0.22 : active ? 0.29 : 0.44);
	const n = [146.83, 220, 293.66, 329.63, 261.63, 196, 246.94, 220][beat % 8];
	if (beat % 4 === 0) tone("ambient", 54, 1.4, "sine", 58);
	if (beat % 2 === 0 || active) tone("music", n, 0.45, "triangle");
	if (active && beat % 4 === 0) tone("music", 108, 0.2, "sine", 36);
	if (active && g.wave > 12 && beat % 2) tone("music", n * 2, 0.09);
	if (active && boss) tone("music", n / 2, 0.19, "sawtooth");
	beat++;
}

import { samples } from "./voices";
const clips = new Map<string, AudioBuffer>(),
	lastShot = new Map<number, number>();
let shots = 0;
export function machineSound(k: number, tiers: number[], demo = false) {
	if (!ctx || !prefs.shots || document.hidden || shots >= 10) return;
	const now = ctx.currentTime;
	if (!demo && now - (lastShot.get(k) ?? -1) < (k === 9 ? 0.28 : 0.06)) return;
	lastShot.set(k, now);
	const key = [k, ...tiers].join();
	let buffer = clips.get(key);
	if (!buffer) {
		const data = samples(k, tiers, ctx.sampleRate);
		buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
		buffer.getChannelData(0).set(data);
		if (clips.size >= 128) clips.clear();
		clips.set(key, buffer);
	}
	const src = ctx.createBufferSource(),
		gain = ctx.createGain();
	src.buffer = buffer;
	gain.gain.value = (prefs.shots * 0.00165) / Math.sqrt(1 + shots * 0.6);
	src.connect(gain).connect(ctx.destination);
	shots++;
	src.onended = () => {
		shots--;
		src.disconnect();
		gain.disconnect();
	};
	src.start();
}

// 104 BPM workshop loop. Schedule ahead so the beat survives uneven 3D frames.
let step = 0, due = 0;
const roots = [38, 34, 41, 36, 38, 34, 36, 33];
const melody = [62, 69, 72, 69, 65, 64, 60, 57, 62, 65, 69, 72, 67, 64, 62, 60];
export function menuMusic() {
	if (!ctx || ctx.state !== "running" || document.hidden || !prefs.music) return;
	const now = ctx.currentTime;
	if (due < now) due = now;
	while (due < now + 0.24) {
		const bar = Math.floor(step / 8) % 8, i = step % 8;
		const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
		const root = roots[bar];
		if ([0, 3, 4, 6].includes(i))
			tone("music", hz(root + (i === 6 ? 12 : 0)), .46, "triangle", undefined, due, .8);
		if (i === 0 || i === 4)
			tone("music", 144, .17, "sine", 43, due, .94);
		if (i === 2 || i === 6)
			tone("music", 390, .082, "triangle", 125, due, .3);
		if (i % 2)
			tone("music", 2100, .04, "sine", 1340, due, .11);
		if (i === 0 || i === 5 || (bar % 2 && i === 3)) {
			const note = melody[bar * 2 + (i >= 5 ? 1 : 0)] + (i === 3 ? 7 : 0);
			tone("music", hz(note), .82, "sine", undefined, due, .63);
			tone("music", hz(note + 12), .23, "triangle", undefined, due, .18);
		}
		step++;
		due += 30 / 104;
	}
}
