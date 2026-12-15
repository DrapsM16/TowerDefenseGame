import { maps, at } from "./map";
import { names, tower, type Tower } from "./towers";
import { enemy } from "./combat";
import { Game } from "./sim";
export const slot =
	typeof localStorage === "undefined"
		? "1"
		: localStorage.getItem("guest") || "1";
export function encode(g: Game) {
	return JSON.stringify({ version: 8, hash: g.hash(), data: g });
}
function legacyHash(data: object) {
	let h = 0;
	for (const c of JSON.stringify(data))
		h = Math.imul(h ^ c.charCodeAt(0), 16777619);
	return h >>> 0;
}
function validCurls(value: unknown) {
	const b = value as Game["bins"][number];
	return (
		(b.serial === undefined || Number.isSafeInteger(b.serial)) &&
		(b.curls === undefined ||
			(Array.isArray(b.curls) &&
				b.curls.length <= 8 &&
				b.curls.every(
					(c) =>
						c &&
						Number.isFinite(c.x) &&
						Number.isFinite(c.y) &&
						Number.isSafeInteger(c.n) &&
						c.n > 0,
				) &&
				b.curls.reduce((s, c) => s + c.n, 0) === b.count))
	);
}
export function decode(text: string) {
	const { version, data, hash } = JSON.parse(text),
		g = new Game();
	if (
		version === 1 &&
		data &&
		Array.isArray(data.xp) &&
		data.xp.length === 4 &&
		data.xp.every(Number.isFinite) &&
		Number.isFinite(data.playerXP) &&
		!data.sandbox
	) {
		let checksum = 0;
		for (const ch of JSON.stringify(data))
			checksum = Math.imul(checksum ^ ch.charCodeAt(0), 16777619);
		if (checksum >>> 0 !== hash) throw Error("Invalid legacy save");
		g.playerXP = data.playerXP;
		g.xp = names.map((_, i) => data.xp[i] ?? 0);
		g.lifetime = [...g.xp];
		g.plans = (data.xp as number[]).map((x) =>
			[0, 1, 2].map(
				() => [0, 25, 100, 260, 550].filter((cost) => x >= cost).length,
			),
		);
		g.plans.push(...names.slice(4).map(() => [0, 0, 0]));
		return g;
	}
	if (
		![2, 3, 4, 5, 6, 7, 8].includes(version) ||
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
		version >= 4 &&
		(!int(data.hero, 2) ||
			!int(data.credits, Number.MAX_SAFE_INTEGER) ||
			!Array.isArray(data.inventory) ||
			data.inventory.length !== 2 ||
			!data.inventory.every((n: number) => int(n, Number.MAX_SAFE_INTEGER)) ||
			!Array.isArray(data.fixtures) ||
			data.fixtures.length > 500 ||
			data.fixtures.some(
				(f: Game["fixtures"][number]) =>
					!f ||
					!int(f.kind, 1) ||
					!int(f.id, Number.MAX_SAFE_INTEGER) ||
					!Number.isFinite(f.x) ||
					!Number.isFinite(f.y),
			))
	)
		throw Error("Invalid inventory");
	if (
		!shape(version < 8 ? { ...g, ...data } : data, { ...g, earned: data.earned, soldStats: data.soldStats }) ||
		(version >= 7 &&
			(data.medals.length !== maps.length ||
				!data.medals.every((n: number) => int(n, 15)))) ||
		(version >= 4 &&
			(!int(data.map, version < 7 ? 3 : maps.length - 1) ||
				!data.bins ||
				Array.isArray(data.bins) ||
				Object.entries(data.bins).some(
					([id, v]) =>
						!/^\d+$/.test(id) ||
						!v ||
						!validCurls(v) ||
						!["count", "made", "age", "scrap"].every((key) =>
							int((v as Record<string, number>)[key], Number.MAX_SAFE_INTEGER),
						),
				))) ||
		(version >= 3 &&
			(!int(data.chill, 450) || !int(data.rentals, Number.MAX_SAFE_INTEGER))) ||
		!["", "Shipment secured", "Line breached"].includes(data.status) ||
		data.towers.length > 500 ||
		data.enemies.length > 50000 ||
		data.towers.some(
			(t: ReturnType<typeof tower>) =>
				!shape(t, tower({ x: 0, y: 0 }, 0, 1)) ||
				!(
					int(t.k, version >= 5 ? 11 : 9) ||
					(version === 8 && t.k >= 17 && int(t.k, 19)) ||
					t.k === 12 + data.hero
				) ||
				("landing" in t && !int(t.landing as number, 5000)) ||
				!validSetup(t, data.map ?? 0) ||
				!int(t.mode, 8) ||
				!t.tiers.every((n) => int(n, 5)),
		) ||
		data.enemies.some(
			(e: ReturnType<typeof enemy>) =>
				!shape(e, enemy(0, 1, 1)) || !int(e.k, 13),
		) ||
		!data.pending.every((n: number) => int(n, 4313) && n % 100 < 14) ||
		![40, 60, 80, 100].includes(data.target) ||
		data.plans.length !==
			(version === 2
				? 4
				: version === 3
					? 8
					: version === 4
						? 10
						: version < 8
							? 12
							: names.length) ||
		data.plans.some(
			(row: number[]) =>
				!Array.isArray(row) || row.length !== 3 || row.some((n) => !int(n, 5)),
		) ||
		![data.work, data.investment, data.lifetime, data.lastXP].every(
			(row) => row.length === data.plans.length && row.every(Number.isFinite),
		) ||
		!data.xp.every(Number.isFinite) ||
		data.fx.some(
			(f: Game["fx"][number]) =>
				!f ||
				!int(f.k, 19) ||
				!shape(f.a, { x: 0, y: 0 }) ||
				!shape(f.b, { x: 0, y: 0 }) ||
				!Number.isFinite(f.life),
		) ||
		data.trails.some(
			(r: Game["trails"][number]) => !shape(r, { x: 0, y: 0, id: 0, life: 0 }),
		)
	)
		throw Error("Invalid data");
	if (data.earned !== undefined && !int(data.earned, Number.MAX_SAFE_INTEGER))
		throw Error("Invalid earnings");
	const stats = data.soldStats;
	if (stats !== undefined && (!stats || !int(stats.kills, Number.MAX_SAFE_INTEGER) ||
		!int(stats.best, stats.kills) || !Number.isFinite(stats.damage) || stats.damage < 0 ||
		!int(stats.kind, names.length - 1))) throw Error("Invalid tower statistics");
	Object.assign(g, data);
	if (
		(version < 8 ? legacyHash(data) : g.hash()) !== hash ||
		g.sandbox ||
		!Number.isInteger(g.wave) ||
		g.wave < 0 ||
		g.wave > Number.MAX_SAFE_INTEGER ||
		g.xp.length !== g.plans.length ||
		!Array.isArray(g.towers) ||
		g.towers.some((t) => t.tiers.length !== 3 || t.k < 0 || t.k > 19) ||
		![1, 2, 3].includes(g.speed)
	)
		throw Error("Invalid backup");
	if (version === 8) {
		const point = (p: unknown) =>
			shape(p as Record<string, unknown>, { x: 0, y: 0 });
		if (
			!int(g.prep, 150) ||
			g.zones.length > 180 ||
			g.zones.some(
				(z) => !point(z) || !int(z.life, 600) || !Number.isFinite(z.power),
			) ||
			g.missiles.some(
				(m) => !point(m) || !int(m.life, 105) || !Number.isFinite(m.power),
			)
		)
			throw Error("Invalid moving entities");
	}
	if (version < 4) {
		g.credits = 0;
		g.fixtures = [];
		g.inventory = [2, 0];
		g.map = 0;
		g.bins = {};
	}
	if (version < 8) {
		const extension = names.slice(g.plans.length);
		for (const row of [g.work, g.investment, g.lifetime, g.lastXP, g.xp])
			row.push(...extension.map(() => 0));
		g.plans.push(...extension.map(() => [0, 0, 0]));
	}
	if (version < 7) {
		g.medals = maps.map(() => 0);
		if (g.cleared >= g.target) g.medals[g.map] = 1 << (g.target / 20 - 2);
	}
	if (version < 6 && g.map) {
		const ratio =
			(maps[g.map].route.length - 1) / [1328, 1464, 1413, 1456][g.map];
		for (const e of g.enemies) {
			e.d *= ratio;
			if (!e.tow) Object.assign(e, at(e.d, g.map));
		}
		for (const t of g.towers)
			if (t.landing !== undefined) t.landing = Math.round(t.landing * ratio);
	}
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
function validSetup(t: Tower, map: number) {
	const position = (v: { x: number; y: number }) =>
		v && Number.isFinite(v.x) && Number.isFinite(v.y);
	if (
		t.landing !== undefined &&
		t.landing >= maps[map].route.length &&
		t.k === 17
	)
		return false;
	if (
		t.timers &&
		(!Array.isArray(t.timers) ||
			t.timers.length !== 3 ||
			!t.timers.every(Number.isFinite))
	)
		return false;
	if (t.patrol && (!Array.isArray(t.patrol) || !t.patrol.every(position)))
		return false;
	if (t.k !== 17) return !t.squad;
	const s = t.squad;
	return (
		!!s &&
		Number.isFinite(s.bank) &&
		Number.isFinite(s.progress) &&
		Array.isArray(s.links) &&
		Array.isArray(s.scrap) &&
		s.scrap.every(position) &&
		Array.isArray(s.bots) &&
		s.bots.every(
			(r) =>
				position(r) &&
				Number.isFinite(r.hp) &&
				Array.isArray(r.hold) &&
				["Titan", "Carrier", "Drone", "Mech", "Hive", "Mini", "Bot"].includes(
					r.kind,
				),
		)
	);
}
