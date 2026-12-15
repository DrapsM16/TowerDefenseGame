import { portraits } from "./portraits";
import { categories, roles } from "./towers";
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { reading, description, research } from "./research";
import { tutorials } from "./line";
import { badge } from "./badges";
import { music, sound, prefs } from "./audio";
import { save, load, encode, decode, slot, warning } from "./save";
import { paths, details } from "./paths";
import { activate, kinds } from "./combat";
import { foes } from "./foes";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { art, colors } from "./art";
import { Game, Clock } from "./sim";
import { models } from "./models";
import { names, cost, modes, tower, type Tower } from "./towers";
import { dist, type Point } from "./map";
import "./style.css";
const el = (id: string) => document.getElementById(id) as HTMLElement;
const canvas = document.querySelector("canvas") as HTMLCanvasElement,
	engine = new Engine(canvas, true),
	scene = new Scene(engine),
	world = art(scene);
const renderFoes = foes(world);
let g = await load(),
	clock = new Clock(),
	draw = models(world),
	choice = -1,
	pick: Tower | undefined,
	mouse: Point | undefined,
	inspect = false,
	prior = true;
async function restart() {
	if (!g.sandbox) {
		const fresh = new Game();
		fresh.playerXP = g.playerXP;
		fresh.xp = g.xp;
		fresh.plans = g.plans;
		fresh.lifetime = g.lifetime;
		fresh.configure(g.target);
		g = fresh;
		await save(g);
	}
	location.reload();
}
const btn = (id: string, title: string, txt: string) =>
	'<button id="' +
	id +
	'" title="' +
	title +
	'" aria-label="' +
	title +
	'">' +
	txt +
	"</button>";
function shop(k: number) {
	return `<button class="shop" id="buy${k}" style="--paint:#${colors[k]}" title="${names[k]} • ${roles[k]}"><img alt="" data-model="${k},0,0,0"><span>${names[k]}</span><b>${cost[k]} g</b></button>`;
}
el("hud").innerHTML =
	'<header><div class="pill"><span style="color:#ff546e">♥</span> <b id="hp"></b></div><div class="pill">🧵 <b id="grams"></b> g</div><div class="grow"></div><div class="pill" id="wave"></div>' +
	btn("book", "Blueprints • B", "Blueprints") +
	'<select id="difficulty" aria-label="Difficulty"><option value="40">Easy 40</option><option value="60">Medium 60</option><option value="80">Hard 80</option><option value="100">Final 100</option></select>' +
	btn("eye", "Inspect • I", "◉") +
	btn("settings", "Settings", "⚙") +
	'</header><div id="boss" hidden></div><button id="chill" title="Slow traffic by 55% for 15 seconds of running waves. Each rental costs 75 g more."></button><aside>' +
	categories
		.map(
			(c) =>
				`<section class="category"><h3>${c.name}</h3>${c.ids.map(shop).join("")}</section>`,
		)
		.join("") +
	btn("auto", "Auto-start waves", "Auto") +
	'<div class="row">' +
	btn("pause", "Pause", "Ⅱ") +
	btn("play", "Start or resume", "▶") +
	btn("speed", "Fast forward", "1×") +
	'</div></aside><article id="panel" hidden></article><footer><div id="abilities"></div><span id="note"></span></footer>';
portraits();
const chill = el("chill") as HTMLButtonElement;
chill.onclick = () => {
	if (g.coolBend()) sound("scan");
};
const panel = el("panel");
const difficulty = el("difficulty") as HTMLSelectElement;
difficulty.value = String(g.target);
difficulty.onchange = () => g.configure(Number(difficulty.value));
function book(p = 0) {
	research(g, pick, () => void save(g), p);
}
el("book").onclick = () => book();
let resume = false;
function close() {
	if (resume && !g.status && !inspect) g.paused = false;
	resume = false;
	panel.classList.remove("left", "machine", "failed");
	panel.replaceChildren();

	choice = -1;
	pick = undefined;
	panel.hidden = true;
	mouse = undefined;
	document.querySelectorAll(".shop").forEach((b) => {
		b.classList.remove("on");
	});
}
function select(t: Tower) {
	close();
	pick = t;
	panel.classList.add("machine");
	panel.style.setProperty("--paint", `#${colors[t.k]}`);
	panel.classList.toggle("left", t.x > 60);
	if (prefs.autoPause && !g.paused) {
		resume = true;
		g.paused = true;
	}
	panel.hidden = false;
	panel.innerHTML =
		'<div class="row"><img id="portrait" alt=""><h2 class="grow">' +
		names[t.k] +
		' <strong id="build"></strong>' +
		"</h2>" +
		btn("x", "Close", "×") +
		'</div><div id="stats"><div>⚡ Damage<b id="damage"></b></div><div>♻ Recycled<b id="kills"></b></div><div>✦ Type XP<b id="typexp"></b></div></div><select id="target">' +
		modes
			.map((s, i) => `<option ${t.mode === i ? "selected" : ""}>${s}</option>`)
			.join("") +
		'</select><div id="paths"></div>' +
		btn("expand", "All tiers", "Blueprints • B") +
		btn("sell", "Sell tower", `Sell • ${Math.floor(t.spent * 0.7)} g`);
	el("target").hidden = t.k === 3 || t.k === 7;
	el("expand").onclick = () => book();
	el("paths").innerHTML = [0, 1, 2]
		.map((i) => btn(`tier${i}`, `Upgrade path ${i + 1}`, ""))
		.join("");
	for (let i = 0; i < 3; i++)
		el(`tier${i}`).onclick = () => {
			if (g.lock(t, i).includes("research")) book(i);
			else g.upgrade(t, i);
		};
	el("target").onchange = (e) =>
		(t.mode = (e.target as HTMLSelectElement).selectedIndex);
	el("sell").onclick = () => {
		if (t.left) g.cancel(t);
		else g.sell(t);
		close();
	};
	el("x").onclick = close;
}
function resize() {
	engine.resize();
	world.resize();
}
window.onresize = resize;
function toggle() {
	if (g.status) return;
	inspect = !inspect;
	if (inspect) {
		prior = g.paused;
		g.paused = true;
		close();
	} else g.paused = prior;
	document.body.classList.toggle("inspect", inspect);
	el("hud").hidden = inspect;
	world.inspection(inspect);
	resize();
}
el("eye").onclick = toggle;
el("settings").onclick = () => {
	if (g.status) return;
	close();
	g.paused = true;
	panel.hidden = false;
	panel.innerHTML =
		"<h2>Workshop • Guest " +
		slot +
		"</h2><strong>Level " +
		(1 + Math.floor(g.playerXP / 250)) +
		" • " +
		(g.playerXP % 250) +
		"/250 XP</strong><small>Research is shared across runs.</small>" +
		names.map((n, i) => `${n} • ${Math.floor(g.xp[i])} XP`).join("<br>") +
		'<div class="row">' +
		[1, 2, 3]
			.map((i) => btn(`guest${i}`, "Switch profile", `Guest ${i}`))
			.join("") +
		'</div><small>Right drag to pan • Wheel to zoom • I to inspect and return</small><div id="prefs"></div>' +
		btn("lab", "Sandbox", "Sandbox") +
		btn("export", "Backup", "Export save") +
		'<label>Import<input type="file" id="import" accept=".json"></label>' +
		btn("reset", "Restart", "Restart run") +
		btn("x", "Close", "Close");
	// Profile settings
	const settings = el("prefs");
	settings.innerHTML = (Object.keys(prefs) as (keyof typeof prefs)[])
		.map(
			(k) =>
				"<label>" +
				{
					autoPause: "Pause on selection",
					destruction: "Shell sounds",
					motion: "Reduced motion",
					low: "Low graphics",
					ui: "UI",
					ambient: "Ambience",
					music: "Music",
					effects: "Effects",
				}[k] +
				'<input id="opt' +
				k +
				'" ' +
				(typeof prefs[k] === "boolean"
					? `type="checkbox" ${prefs[k] ? "checked" : ""}`
					: `type="range" min="0" max="100" value="${prefs[k]}"`) +
				"></label>",
		)
		.join("");
	settings.oninput = (e) => {
		const f = e.target as HTMLInputElement;
		Object.assign(prefs, {
			[f.id.slice(3)]: f.type === "checkbox" ? f.checked : Number(f.value),
		});
		localStorage.setItem("mix", JSON.stringify(prefs));
		quality();
	};
	for (let i = 1; i <= 3; i++)
		el(`guest${i}`).onclick = async () => {
			await save(g);
			localStorage.setItem("guest", String(i));
			location.reload();
		};
	if (g.sandbox) label("lab", "Leave sandbox");
	el("lab").onclick = async () => {
		if (g.sandbox) {
			location.reload();
			return;
		}
		await save(g);
		sandbox();
	};
	el("reset").onclick = () => {
		if (confirm("Restart this run? Earned XP stays.")) restart();
	};
	el("x").onclick = close;
	(el("export") as HTMLButtonElement).disabled = g.sandbox;
	el("export").onclick = () => {
		const a = document.createElement("a");
		a.href = URL.createObjectURL(new Blob([encode(g)]));
		a.download = `DrapsLabs-${slot}.json`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	};
	el("import").onchange = async (e) => {
		const f = (e.target as HTMLInputElement).files?.[0];
		if (!f) return;
		try {
			const run = decode(await f.text());
			if (confirm("Replace this guest save?")) {
				g = run;
				g.paused = true;
				await save(g);
				location.reload();
			}
		} catch {
			alert("Invalid or damaged save");
		}
	};
};
let last = "";
function checkpoint() {
	if (g.sandbox || inspect) return;
	const key = [
		g.cleared,
		Math.floor(g.tick / 150),
		g.status,
		g.cash,
		g.paused,
		g.running,
		g.auto,
		g.speed,
		g.id,
		g.target,
		g.plans,
		g.freeplay,
		g.towers.map((t) => t.mode),
	].join();
	if (
		(g.paused ||
			last.split(",")[0] !== String(g.cleared) ||
			last.split(",")[1] !== String(Math.floor(g.tick / 150))) &&
		last !== key
	) {
		last = key;
		void save(g);
	}
}
window.addEventListener("pagehide", () => void save(g));
if (
	location.protocol !== "file:" &&
	import.meta.env.PROD &&
	"serviceWorker" in navigator
)
	navigator.serviceWorker.register("./sw.js");
el("play").onclick = () => {
	if (el("prefs") && !panel.hidden) close();
	g.play();
};
el("pause").onclick = () => (g.paused = true);
el("speed").onclick = () => (g.speed = (g.speed % 3) + 1);
el("auto").onclick = () => (g.auto = !g.auto);
names.forEach((_, i) => {
	const b = el(`buy${i}`);
	b.onclick = () => {
		if (g.status) return;
		const last = choice;
		close();
		if (last !== i) {
			choice = i;
			b.classList.add("on");
		}
	};
});
function pointer(e: MouseEvent) {
	const a = world.point(e);
	if (e.shiftKey) {
		a.x = Math.round(a.x / 5) * 5;
		a.y = Math.round(a.y / 5) * 5;
	}
	return a;
}
canvas.onpointermove = (e) => (mouse = pointer(e));
canvas.onpointerleave = () => (mouse = undefined);
canvas.onclick = (e) => {
	if (inspect || g.status) return;
	const p = pointer(e);
	if (choice >= 0) {
		const placed = g.place(p, choice);
		if (placed) {
			if (!g.running) cosmetic.set(placed.id, performance.now());
			sound("place");
			close();
		}
		return;
	}
	const t = g.towers.find((t) => dist(t, p) < 2.7);
	if (t) select(t);
	else close();
};
window.onkeydown = (e) => {
	if (reading()) return;
	if (!inspect && !g.status && !e.repeat) {
		if (e.key.toLowerCase() === "b") book();
		if (pick && ["1", "2", "3"].includes(e.key))
			el(`tier${Number(e.key) - 1}`).click();
	}
	if (g.status) return;
	if (e.key === "Escape") inspect ? toggle() : close();
	if (e.key === "i") toggle();
	if (!inspect && e.key === " " && e.target === document.body) {
		e.preventDefault();
		if (g.paused) g.play();
		else g.paused = true;
	}
};
function label(id: string, v: string | number) {
	if (el(id).textContent !== String(v)) el(id).textContent = String(v);
}
function upgrades(t: Tower) {
	label("build", t.tiers.join("-"));
	const model = [t.k, ...t.tiers].join();
	if (el("portrait").dataset.model !== model)
		el("portrait").dataset.model = model;
	label("damage", Math.round(t.damage).toLocaleString());
	label("kills", t.kills.toLocaleString());
	label("typexp", Math.floor(g.xp[t.k]).toLocaleString());
	for (let i = 0; i < 3; i++) {
		const b = el(`tier${i}`) as HTMLButtonElement,
			n = t.tiers[i],
			path = paths[t.k][i];
		const msg = g.lock(t, i),
			s =
				badge(t.k, i, Math.min(5, n + 1)) +
				"<div><strong>" +
				(n === 5 ? "MAX " : `T${n + 1}`) +
				"</strong> " +
				path[Math.min(n, 4)] +
				"<small>" +
				details(t, i) +
				"</small><small class='tag'>" +
				(n === 5 ? "MAX" : msg || `${g.price(t, i)} g`) +
				"</small></div>";
		if (b.dataset.last !== s) {
			b.innerHTML = s;
			b.dataset.last = s;
		}
		b.title = description(t, i, Math.min(5, n + 1));
		b.disabled = !!msg && !msg.includes("research");
	}
}
function abilities() {
	const a = g.towers.filter(
		(t) => (t.k === 2 && t.tiers[0] === 5) || (t.k === 3 && t.tiers[1] === 5),
	);
	const root = el("abilities");
	if (root.dataset.keys !== a.map((t) => t.id).join()) {
		root.dataset.keys = a.map((t) => t.id).join();
		root.innerHTML = a.map((t) => btn(`act${t.id}`, "Activate", "")).join("");
		for (const t of a) el(`act${t.id}`).onclick = () => activate(g, t);
	}
	for (const t of a)
		label(
			`act${t.id}`,
			(t.k === 2 ? "❄ Freeze" : "⚡ Boost") +
				(t.cd ? ` ${Math.ceil(t.cd / 30)}s` : ""),
		);
}
function sandbox() {
	close();
	g.sandbox = true;
	g.cash = 999999;
	g.lives = 999999;
	g.auto = false;
	panel.hidden = false;
	panel.innerHTML =
		'Sandbox • progress disabled<input type="number" min="1" max="100" id="num" value="1">' +
		btn("jump", "Start wave", "Jump to wave") +
		'<select id="foe">' +
		kinds.map((k) => `<option>${k}</option>`).join("") +
		"</select>" +
		btn("spawn", "Spawn", "Spawn enemy") +
		btn("x", "Close", "Close");
	el("jump").onclick = () => {
		g.status = "";
		g.fx = [];
		g.trails = [];
		g.enemies = [];
		g.running = false;
		g.wave =
			Math.min(
				100,
				Math.max(
					1,
					Math.floor(Number((el("num") as HTMLInputElement).value) || 1),
				),
			) - 1;
		g.play();
		close();
	};
	el("spawn").onclick = () => {
		if (!g.running) {
			g.wave = Math.max(1, g.wave);
			g.running = true;
		}
		g.spawn((el("foe") as HTMLSelectElement).selectedIndex);
		g.paused = false;
	};
	el("x").onclick = close;
}
function hud() {
	if (g.status && !el("again")) {
		close();
		panel.hidden = false;
		panel.innerHTML =
			"<h2>" +
			g.status +
			"</h2>Wave " +
			g.wave +
			" • " +
			g.towers.reduce((n, t) => n + t.kills, 0) +
			" recycled" +
			(g.status === "Shipment secured"
				? btn("continue", "Continue freeplay", "Continue freeplay")
				: "") +
			btn("again", "Play again", "Play again");
		if (g.status === "Line breached") {
			panel.classList.add("failed");
			panel.innerHTML = `<div class="verdict"><span>PRODUCTION LINE BREACHED</span><h1>FAILED</h1><p>Wave ${g.wave} <strong> / </strong> ${g.towers.reduce((n, t) => n + t.kills, 0).toLocaleString()} recycled</p>${btn("again", "Play again", "↻  Play again")}</div>`;
		}
		el("again").onclick = restart;
		if (el("continue"))
			el("continue").onclick = () => {
				g.continue();
				close();
				el("abilities").hidden = false;
			};
	}
	label("hp", g.sandbox ? "LAB" : g.lives);
	label("grams", g.cash);
	label("wave", `▰ ${g.wave} / ${g.freeplay ? "∞" : g.target}`);
	difficulty.hidden = !!(g.wave || g.towers.length || g.sandbox);
	const boss = g.enemies.find((e) => e.k >= 10),
		banner = el("boss");
	banner.hidden = !boss;
	if (boss) {
		const hp = Math.ceil((boss.hp / boss.max) * 100),
			info =
				kinds[boss.k] +
				" · " +
				hp +
				"% · " +
				Math.ceil(boss.armor) +
				" armour · " +
				(boss.warning ? "⚠ " : "") +
				["Swarm", "Replate", "Cloak", "High-infill swarm"][boss.k - 10];
		if (banner.dataset.last !== info) {
			banner.dataset.last = info;
			banner.innerHTML = `${info}<div style="--hp:${hp}%"></div>`;
		}
	}
	label("speed", `${g.speed}×`);
	el("auto").classList.toggle("on", g.auto);
	label(
		"note",
		g.status
			? ""
			: warning
				? warning
				: choice >= 0
					? (mouse && g.reason(mouse, choice)) ||
						"Click to print • Shift snaps • Esc cancels"
					: g.paused
						? g.running
							? "Paused"
							: `Next   ${g.preview()}   ${tutorials[g.wave + 1] ?? ""}`
						: g.enemies.some((e) => e.warning)
							? "⚠ Boss releasing reinforcements"
							: "",
	);
	if (pick)
		label(
			"sell",
			pick.left
				? `Cancel print +${pick.price} g`
				: `Sell • ${Math.floor(pick.spent * 0.7)} g`,
		);
	if (pick) upgrades(pick);
	if (!inspect && g.status) el("abilities").hidden = true;
	abilities();
}
function quality() {
	engine.setHardwareScalingLevel(prefs.low ? 1.6 : 1);
	resize();
}
quality();
let jobs = 0,
	heard = -1;
function audio() {
	music(g);
	const now = g.towers.filter((t) => t.left).length;
	if (jobs > now) sound("done");
	jobs = now;
	if (heard !== g.tick) {
		const played = new Set<string>();
		for (const e of g.events)
			if (g.tick - 11 + e.life > heard && !played.has(e.kind)) {
				sound(e.kind, e.k);
				played.add(e.kind);
			}
		heard = g.tick;
	}
}
const cosmetic = new Map<number, number>();
Object.assign(window, { state: () => g });
engine.runRenderLoop(() => {
	clock.advance(g, Math.min(engine.getDeltaTime(), 250));
	audio();
	world.move(prefs.motion ? 0 : g.tick / 30, g.chill > 0);
	const spot = Vector3.Project(
		new Vector3(13, 0, -35),
		Matrix.Identity(),
		world.cam.getTransformationMatrix(),
		world.cam.viewport.toGlobal(canvas.clientWidth, canvas.clientHeight),
	);
	chill.style.left = `${spot.x}px`;
	chill.style.top = `${spot.y}px`;
	chill.hidden =
		!!g.status ||
		spot.x < 45 ||
		spot.x > canvas.clientWidth - 45 ||
		spot.y < 85 ||
		spot.y > canvas.clientHeight - 50;
	chill.disabled = !!g.chill || g.cash < g.rent;
	chill.classList.toggle("active", !!g.chill);
	label(
		"chill",
		g.chill ? `❄ CHILL · ${Math.ceil(g.chill / 30)}s` : `❄ CHILL • ${g.rent} g`,
	);
	draw(
		g.towers.map((t) => {
			const start = cosmetic.get(t.id);
			if (start === undefined) return t;
			const f = (performance.now() - start) / 1500;
			if (g.running || prefs.motion || f >= 1) {
				cosmetic.delete(t.id);
				return t;
			}
			return { ...t, left: 1 - f, duration: 1 };
		}),
		choice >= 0 && mouse ? tower(mouse, choice, -1) : pick,
		!mouse || !g.reason(mouse, choice),
		choice >= 0,
	);
	renderFoes(g);
	hud();
	checkpoint();
	scene.render();
});
