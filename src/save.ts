import { tower } from "./towers";
import { enemy } from "./combat";
import { Game } from "./sim";
export const slot =
	typeof localStorage === "undefined"
		? "1"
		: localStorage.getItem("guest") || "1";
export function encode(g: Game) {
	return JSON.stringify({ version: 1, hash: g.hash(), data: g });
}
export function decode(text: string) {
	const { version, data, hash } = JSON.parse(text),
		g = new Game();
	if (
		version !== 1 ||
		!data ||
		Object.keys(data).some((k) => !Object.hasOwn(g, k))
	)
		throw Error("Unsupported backup");
	// Reject malformed or untrusted input before it reaches the simulation or interface.
	const shape = (value: Record<string, unknown>, model: object) =>
		value &&
		Object.entries(model).every(([k, v]) =>
			Array.isArray(v)
				? Array.isArray(value[k])
				: typeof v === "number"
					? Number.isFinite(value[k])
					: typeof value[k] === typeof v,
		);
	const int = (n: number, max: number) =>
		Number.isInteger(n) && n >= 0 && n <= max;
	if (
		!shape(data, g) ||
		!["", "Shipment secured", "Line breached"].includes(data.status) ||
		data.towers.length > 500 ||
		data.enemies.length > 1000 ||
		data.towers.some(
			(t: ReturnType<typeof tower>) =>
				!shape(t, tower({ x: 0, y: 0 }, 0, 1)) ||
				!int(t.k, 3) ||
				!int(t.mode, 8) ||
				!t.tiers.every((n) => int(n, 5)),
		) ||
		data.enemies.some(
			(e: ReturnType<typeof enemy>) =>
				!shape(e, enemy(0, 1, 1)) || !int(e.k, 9),
		) ||
		!data.pending.every((n: number) => int(n, 9)) ||
		!data.xp.every(Number.isFinite) ||
		data.fx.some(
			(f: Game["fx"][number]) =>
				!f ||
				!int(f.k, 2) ||
				!shape(f.a, { x: 0, y: 0 }) ||
				!shape(f.b, { x: 0, y: 0 }) ||
				!Number.isFinite(f.life),
		) ||
		data.trails.some(
			(r: Game["trails"][number]) => !shape(r, { x: 0, y: 0, id: 0, life: 0 }),
		)
	)
		throw Error("Invalid data");
	Object.assign(g, data);
	if (
		g.hash() !== hash ||
		g.sandbox ||
		!Number.isInteger(g.wave) ||
		g.wave < 0 ||
		g.wave > 40 ||
		g.xp.length !== 4 ||
		!Array.isArray(g.towers) ||
		g.towers.some((t) => t.tiers.length !== 3 || t.k < 0 || t.k > 3) ||
		![1, 2, 3].includes(g.speed)
	)
		throw Error("Invalid backup");
	return g;
}
let db: IDBDatabase | undefined;
export let warning = "";
export async function load() {
	try {
		db = await new Promise<IDBDatabase>((res, rej) => {
			const r = indexedDB.open("DrapsDefense", 1);
			r.onupgradeneeded = () => r.result.createObjectStore("runs");
			r.onsuccess = () => res(r.result);
			r.onerror = rej;
		});
		for (const id of [slot, `${slot}-old`]) {
			const r = db.transaction("runs").objectStore("runs").get(id);
			const data = await new Promise<string>((res, rej) => {
				r.onsuccess = () => res(r.result);
				r.onerror = rej;
			});
			if (data)
				try {
					const g = decode(data);
					g.paused = true;
					return g;
				} catch {
					warning = "Damaged save • using fallback";
				}
		}
	} catch {
		warning = "Storage unavailable • export a backup";
	}
	return new Game();
}
export function save(g: Game) {
	const active = db;
	if (!active || g.sandbox) return Promise.resolve();
	const data = encode(g);
	return new Promise<void>((res) => {
		const tx = active.transaction("runs", "readwrite"),
			s = tx.objectStore("runs"),
			old = s.get(slot);
		old.onsuccess = () => {
			if (old.result)
				try {
					decode(old.result);
					s.put(old.result, `${slot}-old`);
				} catch {}
			s.put(data, slot);
		};
		tx.oncomplete = () => res();
		tx.onabort = () => {
			warning = "Save failed";
			res();
		};
	});
}
