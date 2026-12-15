import { heroes } from "./towers";
import { maps } from "./map";
import { powers, type Game } from "./sim";
export const lobby = document.createElement("main");
lobby.id = "lobby";
document.body.append(lobby);
const machine = (id: string, name: string, model: string, colour: string) =>
	`<button id="${id}" style="--stripe:${colour}"><img alt="" data-model="${model}"><b>${name}</b></button>`;
const preview = (index: number) => {
	const m = maps[index];
	const path = m.route
		.filter((_, i) => i % 5 === 0)
		.map((p) => `${p.x},${p.y}`)
		.join(" ");
	return `<svg viewBox="0 0 120 74" style="background:#${m.floor[1]}" aria-hidden="true">${m.pools.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff952a" stroke="#b93e16"/>`).join("")}<polyline points="${path}" fill="none" stroke="#243453" stroke-linejoin="round" stroke-width="5"/><polyline points="${path}" fill="none" stroke="#ffe88b" stroke-dasharray="2 4"/><circle cx="12" cy="17" r="4" fill="#82ff8e"/><rect x="104" y="61" width="8" height="8" fill="#fc5449"/></svg>`;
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
		hero = g.hero;
	function front() {
		lobby.innerHTML = `<section class="terminal"><div class="brand">DRAPS<span>LABS</span><br><b>DEFENSE</b></div>
 <div class="stations">${machine("newGame", "▶ Play", "0,2,2,0", "#ffae32")}${machine("library", "Blueprints", "5,1,0,2", "#54d5ff")}${machine("store", "Abilities", "15,0,0,0", "#f588cf")}${machine("workshop", "Settings", "7,0,2,0", "#ba9dff")}</div>
 <p class="balance">◆ ${g.credits} Factory Credits</p>${active ? `<button id="resumeRun">Resume • ${maps[g.map].name} / Wave ${g.wave}</button>` : ""}</section>`;
		get("newGame").onclick = select;
		get("library").onclick = book;
		get("store").onclick = store;
		get("workshop").onclick = settings;
		if (active) get("resumeRun").onclick = leave;
	}
	function store() {
		lobby.innerHTML = `<section class="terminal setup"><header><button id="back">‹ Back</button><h2>Ability shop</h2><strong>◆ ${g.credits} FC</strong></header><div class="products">${powers.map((item, i) => `<div><img alt="" data-model="${15 + i},0,0,0"><h3>${item.name} × ${g.inventory[i]}</h3><p>${item.description}</p><button id="order${i}" ${item.price > g.credits ? "disabled" : ""}>Buy • ${item.price} FC</button></div>`).join("")}</div><p>Each placement lasts one match. Finish a map to earn 50–125 Factory Credits.</p></section>`;
		get("back").onclick = front;
		powers.forEach((_, i) => {
			get(`order${i}`).onclick = () => {
				if (g.purchase(i)) {
					persist();
					store();
				}
			};
		});
	}
	function select() {
		lobby.innerHTML = `<section class="terminal setup"><header><button id="back">‹ Back</button><h2>Select a factory</h2></header><div class="maps">${maps.map((m, i) => `<button id="map${i}">${preview(i)}${m.name}</button>`).join("")}</div><p>Orange pools • Melt Pump and Signal Hub only</p>
 <h3>Difficulty</h3><div class="levels">${["Easy", "Medium", "Hard", "Final"].map((d, i) => `<button id="level${i}">${d}<small>${40 + i * 20} waves · ${[200, 150, 100, 1][i]} ♥ · ${50 + i * 25} FC</small></button>`).join("")}</div>
 <div class="heroes">${heroes.map((h, i) => `<button id="hero${i}" data-tip="${h.name} • ${h.role} • Level 3 · ${h.effect}"><img alt="" data-model="${i + 12},0,0,0">${h.name}</button>`).join("")}</div><small id="heroInfo"></small>
 <button id="launch">Start game ▶</button></section>`;
		function mark() {
			heroes.forEach((_, i) => {
				get(`hero${i}`).classList.toggle("on", i === hero);
			});
			get("heroInfo").textContent = `${heroes[hero].role} · 300 g to deploy`;
			maps.forEach((_, i) => {
				get(`map${i}`).classList.toggle("on", i === index);
				get(`level${i}`).classList.toggle("on", goal === 40 + i * 20);
			});
		}
		maps.forEach((_, i) => {
			get(`map${i}`).onclick = () => {
				index = i;
				mark();
			};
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
