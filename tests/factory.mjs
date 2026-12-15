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
	await click("map1");
	await click("level1");
	await click("hero1");
	await click("launch");
	assert.deepEqual(
		await p.evaluate(() => [state().map, state().target, state().hero]),
		[1, 60, 1],
	);
	await p.evaluate(() => (state().cash = 1500));
	await click("buy18");
	await map(40, 37);
	await click("heroBtn");
	await map(23, 22);
	await p.waitForFunction(() => state().champion && state().towers[0].k === 18);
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
	await map(15, 50);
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
	await p.hover(".poop");
	assert.equal(await p.evaluate(() => state().cash), cash + 40);
	await click("powerTab");
	await click("use0");
	await map(23, 50);
	await p.waitForFunction(() => state().fixtures.length === 1);
	await p.evaluate(() => {
		const g = state();
		g.drop(
			g.towers.find((t) => t.k === 3),
			2,
		);
	});
	assert.equal(await p.evaluate(() => state().cash), cash + 80);
	await p.waitForSelector(".chuteIncome");
	assert.equal(await p.innerText(".chuteIncome"), "+40 g");
	await p.screenshot({ path: "artifacts/income.png" });
	await p.waitForSelector(".chuteIncome", { state: "detached" });
	await click("towerTab");
	await p.hover("#buy5");
	await p.waitForSelector("#tooltip");
	assert.match(await p.innerText("#tooltip"), /Reveals clear/);
	assert.deepEqual(errors, []);
	console.log("factory passed");
} finally {
	await browser.close();
}
