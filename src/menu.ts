import "./maps.css";
import { stations } from "./workshop";
import { heroes } from "./towers";
import { maps, mapRank, waveNames } from "./map";
import { powers, type Game } from "./sim";
export const lobby = document.createElement("main");
lobby.id = "lobby";
document.body.append(lobby);
const preview = (index: number) => {
	const m = maps[index];
	const path = m.route
		.filter((_, i) => i % 2 === 0 || i === m.route.length - 1)
		.map((p) => `${p.x},${p.y}`)
		.join(" ");
	return `<svg viewBox="0 0 120 74" style="background:#${m.floor[1]}" aria-hidden="true">${(m.blocked ?? []).map(([x, y, r, b]) => `<rect x="${x}" y="${y}" width="${r - x}" height="${b - y}" fill="${index === 4 ? "#e6fcff" : "#122c51"}"/>`).join("")}${m.pools.map(({ rim }) => `<polygon points="${rim.map((q) => `${q.x},${q.y}`).join(" ")}" fill="#ff952a" stroke="#b93e16"/>`).join("")}<polyline points="${path}" fill="none" stroke="#243453" stroke-linejoin="round" stroke-width="5"/><polyline points="${path}" fill="none" stroke="#ffe88b" stroke-dasharray="2 4"/><circle cx="12" cy="17" r="4" fill="#82ff8e"/><rect x="104" y="61" width="8" height="8" fill="#fc5449"/></svg>`;
};
export function home(
	g: Game,
	launch: (map: number, goal: number, hero: number) => void,
	settings: () => void,
	book: () => void,
	leave: () => void,
	persist: () => void,
) {
	g.paused = true;
	lobby.hidden = false;
	const get = (id: string) => document.getElementById(id) as HTMLButtonElement;
	const active =
		!g.status && (g.wave || g.towers.length || g.rentals || g.fixtures.length);
	let index = g.map,
		goal = g.target,
		hero = 1;
	function front() {
		lobby.innerHTML = `<section class="factoryHome"><h1 class="brand">DRAPS<span>LABS</span><br><b>DEFENSE</b></h1>
<nav class="stations" aria-label="Factory stations">${stations.map(({ id, label, color }) => `<button id="${id}" aria-label="${label}" style="--stripe:#${color}"><b>${label}</b></button>`).join("")}</nav>
<div class="balance" aria-label="Factory credits"><i class="coin" aria-hidden="true"></i> ${g.credits} FC</div>${active ? `<button id="resumeRun">Resume · ${maps[g.map].name} · Wave ${g.wave}</button>` : ""}</section>`;
		get("newGame").onclick = select;
		get("library").onclick = book;
		get("store").onclick = store;
		get("workshop").onclick = settings;
		if (active) get("resumeRun").onclick = leave;
	}
	function store() {
		lobby.innerHTML = `<section class="terminal setup"><header><button id="back">‹ Back</button><h2>Ability shop</h2><strong><i class="coin" aria-hidden="true"></i> ${g.credits} FC</strong></header><div class="products">${powers
			.slice(0, 1)
			.map(
				(item, i) =>
					`<div><img alt="" data-model="${15 + i},0,0,0"><h3>${item.name} × ${g.inventory[i]}</h3><p>${item.description}</p><button id="order${i}" ${item.price > g.credits ? "disabled" : ""}>Buy • ${item.price} FC</button></div>`,
			)
			.join(
				"",
			)}</div><p>Each placement lasts one match. Finish a map to earn 50–125 Factory Credits.</p></section>`;
		get("back").onclick = front;
		powers.slice(0, 1).forEach((_, i) => {
			get(`order${i}`).onclick = () => {
				if (g.purchase(i)) {
					persist();
					store();
				}
			};
		});
	}
	function medals(i: number) {
		return waveNames
			.map((name, d) => {
				const earned = !!(g.medals[i] & (1 << d)),
					label = `${name} · ${40 + d * 20} waves · ${earned ? "Completed" : "Not completed"}`;
				return `<span class="medal ${earned ? "won" : ""}" style="--medal:#${["ff9e5b", "d9e9ff", "ffdb49", "70ffe7"][d]}" aria-label="${label}" title="${label}"><svg viewBox="0 0 36 40" aria-hidden="true"><path d="M9 19L5 39l10-5 3-9 3 9 10 5-4-20" fill="currentColor"/><path d="M18 1L32 8v16l-14 8L4 24V8Z" fill="#15253a" stroke="currentColor" stroke-width="3"/><text x="18" y="22" text-anchor="middle" fill="currentColor" font-size="16" font-weight="900">${name[0]}</text></svg></span>`;
			})
			.join("");
	}
	function select() {
		lobby.innerHTML = `<section class="terminal setup"><header><button id="back">‹ Back</button><h2>Select a map</h2><strong>★ ${g.medals.reduce((n, v) => n + waveNames.filter((_, i) => v & (1 << i)).length, 0)} / ${maps.length * 4}</strong></header><div class="maps">${maps.map((m, i) => `<button id="map${i}"><span class="mapThumb">${preview(i)}<span class="medals">${medals(i)}</span></span><b>${m.name}</b><small class="rank${i}">${mapRank(i)} · ${Math.round((m.route.length - 1) / 4)} units</small></button>`).join("")}</div><p><span id="ground"></span></p>
 <h3>Wave difficulty</h3><div class="levels">${waveNames.map((d, i) => `<button id="level${i}">${d}<small>${40 + i * 20} waves · ${[200, 150, 100, 1][i]} ♥ · ${50 + i * 25} FC</small></button>`).join("")}</div>
 <div class="heroes">${heroes.map((h, i) => `<button id="hero${i}" data-tip="${h.name} • ${h.role} • Level 3 · ${h.effect}"><img alt="" data-model="${i + 12},0,0,0">${h.name}</button>`).join("")}</div><small id="heroInfo"></small>
 <button id="launch">Start game ▶</button></section>`;
		function mark() {
			get("ground").textContent =
				index === 4
					? "Advanced · Snowbanks restrict placement. Build on the ice."
					: index === 5
						? "Expert · Shortest route. Build on the purple docks."
						: "Orange pools support Polymer Submersibles.";
			waveNames.forEach((name, i) => {
				get(`level${i}`).classList.toggle(
					"completed",
					!!(g.medals[index] & (1 << i)),
				);
				get(`level${i}`).setAttribute(
					"aria-label",
					name + (g.medals[index] & (1 << i) ? " completed" : ""),
				);
			});

			heroes.forEach((_, i) => {
				get(`hero${i}`).hidden = i !== 1;
				get(`hero${i}`).classList.toggle("on", i === hero);
			});
			get("heroInfo").textContent = `${heroes[hero].role} · 650 g to deploy`;
			maps.forEach((_, i) => {
				get(`map${i}`).classList.toggle("on", i === index);
				if (i < 4)
					get(`level${i}`).classList.toggle("on", goal === 40 + i * 20);
			});
		}
		maps.forEach((_, i) => {
			get(`map${i}`).onclick = () => {
				index = i;
				mark();
			};
			if (i < 4)
				get(`level${i}`).onclick = () => {
					goal = 40 + i * 20;
					mark();
				};
		});
		mark();
		heroes.forEach((_, i) => {
			get(`hero${i}`).onclick = () => {
				hero = i;
				mark();
			};
		});
		get("back").onclick = front;
		get("launch").onclick = () => {
			if (
				!active ||
				confirm("Replace the saved match? Research and XP carry over.")
			)
				launch(index, goal, hero);
		};
	}
	front();
}
