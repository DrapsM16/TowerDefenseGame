import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
	executablePath: process.env.CHROME || "/usr/bin/chromium",
	args: [
		"--no-sandbox",
		"--enable-unsafe-swiftshader",
		"--use-angle=swiftshader",
	],
});
const p = await browser.newPage({
	hasTouch: true,
	viewport: { width: 1280, height: 720 },
});
const errors = [];
p.on("pageerror", (e) => {
	errors.push(e.message);
	console.log(e.message);
});
p.setDefaultTimeout(15000);
const click = (id) => p.click("#" + id);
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
	await click("newGame");
	await click("map3");
	await click("hero1");
	await click("launch");
	await click("heroBtn");
	await map(22, 23);
	await map(22, 23);
	await p.waitForFunction(
		() =>
			document.querySelectorAll(".levelStrip img[data-loaded]").length === 20,
	);
	await p.locator(".levelStrip button").last().click();
	await p.waitForSelector(".heroPair img[data-loaded]");
	assert.equal(
		await p.locator(".heroPair b").last().innerText(),
		"Total System Takeover",
	);
	await p.screenshot({ path: "artifacts/levels.png" });
	await click("x");
	await p.evaluate(() => (state().cash = 2500));
	await click("buy10");
	await map(36, 17);
	await map(36, 17);
	await click("landing");
	await map(28, 20);
	await p.waitForFunction(() => state().towers[1]?.landing !== undefined);
	await click("x");
	await click("buy19");
	await map(23, 30);
	await click("buy3");
	await map(50, 48);
	await p.evaluate(() => {
		const g = state();
		const r = g.towers.find((t) => t.k === 3);
		for (let i = 0; i < 4; i++) g.drop(r, 1);
	});
	await p.waitForSelector(".poop");
	await p.screenshot({ path: "artifacts/curls.png" });
	await p.hover(".poop");
	await p.waitForFunction(() => document.querySelectorAll(".poop").length < 4);
	const count = await p.locator(".poop").count();
	await p.locator(".poop").last().tap();
	await p.waitForFunction(
		(n) => document.querySelectorAll(".poop").length < n,
		count,
	);
	assert.deepEqual(
		await p.evaluate(() => state().towers.map((t) => t.k)),
		[13, 10, 19, 3],
	);
	assert.deepEqual(errors, []);
	console.log("arcade passed");
} finally {
	await browser.close();
}
