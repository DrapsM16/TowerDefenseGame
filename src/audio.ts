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
) {
	if (!ctx || !prefs[bus] || voices >= 12) return;
	const c = ctx,
		t = c.currentTime,
		node = c.createOscillator(),
		gain = c.createGain();
	node.type = type;
	node.frequency.setValueAtTime(hz, t);
	node.frequency.exponentialRampToValueAtTime(end, t + len);
	gain.gain.setValueAtTime(0.0001, t);
	gain.gain.linearRampToValueAtTime(0.0014 * prefs[bus], t + 0.009);
	gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
	node.connect(gain).connect(c.destination);
	voices++;
	node.onended = () => {
		voices--;
		node.disconnect();
		gain.disconnect();
	};
	node.start();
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
