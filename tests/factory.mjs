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
const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
p.on("pageerror", (e) => {
	errors.push(e.message);
	console.log(e.message);
});
p.setDefaultTimeout(15000);
const click = (id) => p.click("#" + id);
const map = (x, y) =>
	p.mouse.click(
		576 + ((x - 60) * 1152) / 124,
		360 + ((y - 37) * Math.cos(0.35) * 1152) / 124,
	);
try {
	await p.goto(process.env.URL || "http://localhost:4173");
	await click("newGame");
	await click("map1");
	await click("level1");
	await click("hero1");
	await click("launch");
	assert.deepEqual(
		await p.evaluate(() => [state().map, state().target, state().hero]),
		[1, 60, 1],
	);
	await click("buy8");
	await map(40, 37);
	await click("heroBtn");
	await map(23, 22);
	await p.waitForFunction(() => state().champion && state().towers[0].k === 8);
	await click("play");
	await p.waitForFunction(() => state().tick > 5);
	await click("pause");
	await click("home");
	await p.reload();
	await click("resumeRun");
	assert.equal(await p.evaluate(() => state().champion.k), 13);
	await click("settings");
	await click("lab");
	await click("x");
	await click("buy3");
	await map(66, 49);
	await p.evaluate(() => {
		const g = state(),
			t = g.towers.find((t) => t.k === 3);
		if (!t) throw Error("recycler missing");
		t.left = 0;
		g.drop(t, 2);
	});
	await p.waitForSelector(".poop");
	await p.screenshot({ path: "artifacts/factory.png" });
	const cash = await p.evaluate(() => state().cash);
	await p.click(".poop");
	assert.equal(await p.evaluate(() => state().cash), cash + 40);
	await click("powerTab");
	await click("use0");
	await map(61, 49);
	await p.waitForFunction(() => state().fixtures.length === 1);
	await p.evaluate(() => {
		const g = state();
		g.drop(
			g.towers.find((t) => t.k === 3),
			2,
		);
	});
	assert.equal(await p.evaluate(() => state().cash), cash + 80);
	await click("towerTab");
	await p.hover("#buy9");
	await p.waitForSelector("#tooltip");
	assert.match(await p.innerText("#tooltip"), /penetrate plates/);
	assert.deepEqual(errors, []);
	console.log("factory passed");
} finally {
	await browser.close();
}
