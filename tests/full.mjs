import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("artifacts", { recursive: true });
const browser = await chromium.launch({
	executablePath: process.env.CHROME || "/usr/bin/chromium",
	args: [
		"--no-sandbox",
		"--enable-unsafe-swiftshader",
		"--use-angle=swiftshader",
	],
});
const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
	if (m.type() === "error") errors.push(m.text());
});
p.on("requestfailed", (r) => errors.push(r.url()));
p.on("response", (r) => {
	if (r.status() >= 400) errors.push(r.url());
});
async function shot(n) {
	await p.screenshot({ path: "artifacts/" + n + ".png" });
}
async function click(id) {
	await p.click("#" + id, { timeout: 10000 });
}
async function map(x, y) {
	const { width, height } = await p.locator("#view").boundingBox();
	const scale = Math.min(width / 124, height / 74);
	await p.mouse.click(
		width / 2 + (x - 60) * scale,
		height / 2 + (y - 37) * Math.cos(0.35) * scale,
	);
}
try {
	await p.goto(process.env.URL || "http://localhost:4173");
	await p.waitForFunction(() => window.state);
	console.log("launch");
	await p.waitForFunction(
		() => document.querySelectorAll(".shop img[data-loaded]").length === 8,
	);
	assert.equal(await p.locator(".category").count(), 4);
	await p.waitForFunction(
		() =>
			document.querySelectorAll(".stations button[style*=left]").length === 4,
	);
	await shot("lobby");
	await click("workshop");
	await shot("settings");
	await click("x");
	await click("store");
	await shot("store");
	await click("back");
	await click("newGame");
	await shot("maps");
	await click("launch");
	await click("powerTab");
	await shot("powers");
	await click("towerTab");

	for (const [k, x] of [
		[0, 44],
		[1, 57],
		[0, 68],
	]) {
		await click("buy" + k);
		await map(x, 23);
	}
	assert.equal(await p.evaluate(() => state().cash), 150);
	await click("play");
	await p.evaluate(() => {
		const g = state();
		for (let i = 0; i < 2; i++) {
			if (!g.running) g.play();
			while (g.running && !g.paused) g.step();
		}
	});
	await map(44, 23);
	await click("expand");
	assert.equal(await p.locator("#grid button").count(), 15);
	assert.ok(!(await p.innerText("#grid")).includes("undefined"));
	await p.waitForFunction(
		() => document.querySelectorAll("#grid img[data-loaded]").length === 15,
	);
	const bounds = await p.locator("#blueprints").boundingBox();
	await p.hover("#bp05");
	await shot("research");
	await click("bp01");
	await p.hover("#bp15");
	assert.equal(await p.locator("#grid .chosen").getAttribute("id"), "bp01");
	assert.deepEqual(await p.locator("#blueprints").boundingBox(), bounds);
	await p.dblclick("#bp01");
	assert.equal(await p.evaluate(() => state().plans[0][0]), 1);
	assert.deepEqual(await p.locator("#blueprints").boundingBox(), bounds);
	await click("return");
	await click("tier0");
	await p.waitForFunction(() => state().towers[0].tiers[0] === 1);
	await shot("upgrade");
	await click("x");
	await click("speed");
	await click("speed");
	await click("play");
	await p.waitForFunction(() => state().tick >= 90);
	await shot("combat");
	console.log("combat");
	const final = await p.evaluate(() => {
		const g = state();
		for (let i = 0; i < 40 && !g.status; i++) {
			if (!g.running) g.play();
			let count = 0;
			while (!g.paused && count++ < 6000) g.step();
			if (!g.status)
				for (const t of g.towers)
					for (const path of [0, 0, 2, 2, 0, 0, 0])
						if (path !== 2 || t.tiers[2] < 2) {
							if (g.plans[t.k][path] === t.tiers[path]) g.research(t.k, path);
							g.upgrade(t, path);
						}
		}
		return [g.wave, g.status, g.lives, g.cash];
	});
	console.log(final);
	assert.equal(final[1], "Shipment secured");
	await p.waitForSelector("#again");
	assert.equal(await p.innerText(".verdict h1"), "VICTORY");
	assert.match(await p.innerText(".reward"), /Factory Credits/);
	await shot("victory");
	await click("continue");
	await click("play");
	await p.waitForFunction(() => state().wave === 41);
	await click("settings");
	p.once("dialog", (d) => d.accept());
	await click("reset");
	await p.waitForFunction(() => window.state && state().wave === 0);
	await click("play");
	const failed = await p.evaluate(() => {
		const g = state();
		for (let i = 0; i < 20 && !g.status; i++) {
			if (!g.running) g.play();
			while (!g.paused) g.step();
		}
		return [g.status, g.wave];
	});
	console.log(failed);
	assert.equal(failed[0], "Line breached");
	await p.waitForSelector("#again");
	assert.equal(await p.innerText(".verdict h1"), "FAILED");
	await shot("loss");
	await click("again");
	await p.waitForFunction(() => window.state && state().wave === 0);
	await click("settings");
	await click("lab");
	await click("x");
	const beforeRent = await p.evaluate(() => state().cash);
	await click("chill");
	await p.waitForSelector("#confirmRent");
	assert.equal(await p.evaluate(() => state().cash), beforeRent);
	await shot("confirm");
	await click("cancelRent");
	assert.equal(await p.evaluate(() => state().rentals), 0);
	await click("chill");
	await click("confirmRent");
	assert.equal(await p.evaluate(() => state().cash), beforeRent - 100);
	await p.waitForFunction(() => state().chill === 450);
	await shot("chill");
	console.log(
		await p.evaluate(async () => {
			const g = state();
			for (let x = 7; x < 115 && g.towers.length < 50; x += 8)
				for (let y = 12; y < 69 && g.towers.length < 50; y += 5)
					g.place({ x, y }, g.towers.length % 8);
			for (let i = 0; i < 30; i++) g.spawn(i % 8, i * 8);
			g.play();
			let t = [],
				gl = document.querySelector("canvas").getContext("webgl2");
			for (let i = 0; i < 32; i++)
				t.push(await new Promise((r) => requestAnimationFrame(r)));
			const times = t
				.slice(2)
				.map((n, i) => n - t[i + 1])
				.sort((a, b) => a - b);
			return [
				g.towers.length,
				g.enemies.length,
				gl?.getParameter(
					gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL,
				),
				times[15],
				times[28],
			];
		}),
	);
	await shot("stress");
	assert.deepEqual(errors, []);
} finally {
	console.log(errors.slice(0, 4));
	await browser.close();
}
