import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
	executablePath: process.env.CHROME || "/tmp/chromium",
	args: [
		"--no-sandbox",
		"--enable-unsafe-swiftshader",
		"--use-angle=swiftshader",
	],
});
try {
	const p = await b.newPage({
		viewport: { width: 1280, height: 720 },
		hasTouch: true,
	});
	const errors = [];
	p.on("pageerror", (e) => {
		errors.push(e.message);
		console.log(e.message);
	});
	await p.goto(process.env.URL || "http://localhost:5173");
	await p.waitForSelector("#newGame[style*=left]");
	const shot = async (name) => {
		await p.waitForTimeout(650);
		await p.screenshot({ path: "artifacts/" + name + ".png" });
	};
	await p.click("#newGame");
	assert.equal(await p.locator(".medal").count(), 24);
	await p.click("#map4");
	await p.click("#launch");
	await shot("alpine");
	await p.evaluate(() => {
		const g = state();
		g.wave = 39;
		g.play();
		g.pending = [];
		g.step();
	});
	await p.click("#endHome");
	await p.click("#newGame");
	await p.waitForSelector("#map4 .won");
	await shot("medals");
	await p.reload();
	await p.click("#newGame");
	assert.equal(await p.locator("#map4 .won").count(), 1);
	await p.click("#map5");
	await p.click("#launch");
	await shot("harbor");
	const id = await p.evaluate(() => {
		const g = state();
		g.cash = 20000;
		const lab = g.place({ x: 65, y: 19 }, 3);
		lab.tiers = [0, 5, 0];
		g.recruit({ x: 52, y: 26 });
		g.champion.xp = 8;
		g.place({ x: 39, y: 20 }, 19).tiers = [5, 0, 0];
		g.play();
		g.pending = Array(200).fill(0);
		return g.champion.id;
	});
	await p.waitForSelector("#tray");
	await p.click("#fold");
	await p.waitForSelector("#abilities", { state: "hidden" });
	assert.match(await p.innerText("#fold"), /3\/3/);
	await p.click("#fold");
	await p.click("#act" + id);
	await p.waitForFunction(() => state().champion.cd > 0);
	await shot("tray");
	assert.deepEqual(errors, []);
	console.log("locations passed");
} finally {
	await b.close();
}
