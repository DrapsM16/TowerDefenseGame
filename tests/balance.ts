// Deterministic comparison. Same construction priority on each factory, no sandbox perks.
import { activate } from "../src/combat";
import { Game } from "../src/sim";
import { fits, maps, terrain, dist } from "../src/map";
import { heroes } from "../src/towers";
function positions(map: number) {
	const places = [];
	for (let x = 6; x <= 113; x += 2)
		for (let y = 13; y <= 67; y += 2) {
			const p = { x, y };
			if (fits(p, [], map) && !terrain(p, map, 0)) {
				const score = maps[map].route.reduce(
					(n, q, i) =>
						n +
						(i % 4 === 0 && dist(p, q) < 17
							? 1 + (i / maps[map].route.length) * 0.3
							: 0),
					0,
				);
				places.push({ ...p, score });
			}
		}
	return places.sort((a, b) => b.score - a.score).map(({ x, y }) => ({ x, y }));
}
for (let m = 0; m < 4; m++) {
	const spots = positions(m);
	for (const goal of [40, 60, 80, 100])
		for (const hero of [0, 1, 2]) {
			const g = new Game().nextMatch(m, goal);
			g.hero = hero;
			const next = () => spots.find((p) => fits(p, g.towers, m))!;
			g.recruit(next());
			g.place(next(), 0);
			let leak = 0,
				earned = 0,
				firstFive = 0;
			for (let w = 1; w <= goal; w++) {
				for (const k of process.env.NO_FARM
					? [1, 2, 9]
					: process.env.HUB_FIRST
						? [1, 2, 9, 3]
						: [1, 2, 3, 9])
					if (!g.towers.some((t) => t.k === k)) {
						const placement =
							k === 3 && process.env.EDGE_FARM
								? spots.find(
										(p) =>
											fits(p, g.towers, m) &&
											dist(p, g.towers[0]) > 15 &&
											dist(p, g.towers[0]) < 21,
									)
								: undefined;
						g.place(placement ?? next(), k);
						break;
					}
				for (const t of g.towers) {
					if (t.k >= 10) continue;
					const side = t.k === 3 ? Number(process.env.FARM_PATH ?? 0) : 2;
					for (const p of [
						0,
						0,
						t.k === 3 && side === 1 ? 1 : 2,
						t.k === 3 && side === 1 ? 1 : 2,
						side,
						side,
						side,
					]) {
						if (t.k === 3 && p !== side && t.tiers[p] >= 2) continue;
						if (g.plans[t.k][p] === t.tiers[p]) g.research(t.k, p);
						g.upgrade(t, p);
					}
				}
				const farm = g.towers.find((t) => t.k === 3);
				if (farm?.tiers.includes(5)) firstFive ||= w;
				const saving = process.env.SAVE_FARM && w >= 42 && !firstFive;
				if (
					!saving &&
					w > 24 &&
					g.cash > 1500 &&
					g.towers.length < (w > 80 ? 42 : 24)
				)
					g.place(next(), 1);
				const hp = g.lives;
				g.play();
				let ticks = 0;
				while (!g.paused && ticks++ < 8000) {
					if (g.enemies.some((e) => e.k >= 10)) g.special();
					if (farm && farm.tiers[1] === 5 && !farm.cd) {
						const before = g.cash;
						activate(g, farm);
						earned += g.cash - before;
					}
					g.step();
				}
				if (!leak && g.lives < hp) leak = w;
				for (const t of g.towers)
					if (!process.env.NO_COLLECTION) earned += g.collect(t.id);
				if (g.status) break;
			}
			console.log(
				[
					m,
					goal,
					heroes[hero].name,
					g.cleared,
					leak,
					g.lives,
					g.cash,
					earned,
					g.towers.length,
					g.towers.find((t) => t.k === 3)?.tiers.join(""),
					firstFive,
				].join(","),
			);
		}
}
