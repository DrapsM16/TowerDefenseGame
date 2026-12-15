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
	p.on("pageerror", (e) => console.log(e.message));
	await p.goto(process.env.URL);
	await click("newGame");
	await click("launch");
	assert.equal(await p.locator("#towerRack button").count(), 8);
	await p.evaluate(() => {
		const g = state();
		g.cash = 200000;
		g.plans = g.plans.map(() => [5, 5, 5]);
	});
	await click("buy17");
	await map(106, 23);
	await map(106, 23);
	await p.waitForSelector("#controls select");
	await p.selectOption("#controls select", { label: "Aggressive" });
	await click("x");
	await click("buy19");
	await map(73, 23);
	await map(73, 23);
	await p.getByText("Direct Feed", { exact: true }).click();
	await click("tier1");
	await click("tier1");
	await click("tier1");
	await p.selectOption("#controls select", { label: "TPU" });
	await p.screenshot({ path: "artifacts/material.png" });
	await click("x");
	await click("buy18");
	await map(73, 35);
	const position = () => p.evaluate(() => {
		const { x, y, nav } = state().towers[2];
		return [x, y, nav];
	});
	const initial = await position();
	const { width, height } = await p.locator("#view").boundingBox();
	await p.mouse.down();
	await p.mouse.move(width / 2 + 15 * Math.min(width / 124, height / 74), height / 2 - 18, { steps: 5 });
	await p.mouse.up();
	assert.deepEqual(await position(), initial);
	await map(73, 35);
	await p.getByLabel("Navigation").selectOption("Anchor");
	await p.getByText("Set anchor", { exact: true }).click();
	await map(75, 35);
	const anchored = await position();
	assert.equal(anchored[2], 2);
	assert.ok(Math.abs(anchored[0] - 75) < 0.3);
	await p.getByText("Submerge", { exact: true }).click();
	await click("x");
	assert.deepEqual(
		await p.evaluate(() => state().towers.map((t) => t.k)),
		[17, 19, 18],
	);
	await p.evaluate(() => {
		const g = state();
		g.place({ x: 96, y: 16 }, 17).tiers = [2, 5, 0];
		g.place({ x: 96, y: 30 }, 17).tiers = [0, 2, 5];
		g.towers[0].tiers = [5, 2, 0];
		g.towers[2].tiers = [5, 2, 0];
		g.recruit({ x: 44, y: 23 });
		g.champion.xp = 85;
		g.play();
		g.pending = Array(300).fill(3);
		for (let i = 0; i < 620; i++) g.step();
	});
	await p.waitForSelector('[id$="-network"]');
	await p.click('[id$="-network"]');
	await p.waitForFunction(() => state().towers[0].squad.boost > 0);
	await p.screenshot({ path: "artifacts/fleet.png" });
	await p.evaluate(() => {
		const g = state();
		g.paused = true;
		for (let i = 0; i < 200; i++) g.step();
	});
	await p.waitForTimeout(600);
	await p.screenshot({ path: "artifacts/fleet2.png" });
	assert.deepEqual(errors, []);
	console.log("roster passed");
} finally {
	await browser.close();
}
