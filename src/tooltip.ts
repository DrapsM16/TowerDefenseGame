import "./barlow.css";
const tip = document.createElement("div");
tip.id = "tooltip";
tip.setAttribute("role", "tooltip");
tip.hidden = true;
let current: HTMLElement | null = null;
function hide() {
	current?.removeAttribute("aria-describedby");
	current = null;
	tip.hidden = true;
}
function show(e: Event) {
	const button = (e.target as HTMLElement)?.closest?.<HTMLElement>(
		"[data-tip]",
	);
	if (!button?.dataset.tip) {
		hide();
		return;
	}
	if (current === button) return;
	hide();
	current = button;
	const lines = button.dataset.tip.split(" • ");
	const heading =
		button.dataset.head ??
		(lines.length > 1
			? lines.shift()
			: button.getAttribute("aria-label") || button.textContent);
	tip.replaceChildren();
	const h = document.createElement("b");
	h.textContent = heading || "Workshop";
	tip.append(h);
	for (const line of lines.flatMap((s) => s.split(" · "))) {
		if (!line || line === heading) continue;
		const row = document.createElement("div");
		row.textContent = line;
		row.className = /cannot|no detection|reduced|no attack/i.test(line)
			? "warn"
			: /armour|plate|corro/i.test(line)
				? "armor"
				: /detect|clear|cloak|identif|reveal/i.test(line)
					? "detect"
					: "";
		tip.append(row);
	}
	button.setAttribute("aria-describedby", tip.id);
	(button.closest("dialog") ?? document.body).append(tip);
	tip.hidden = false;
	const rect = button.getBoundingClientRect(),
		w = tip.offsetWidth,
		hgt = tip.offsetHeight;
	tip.style.left = `${Math.max(
		8,
		Math.min(
			innerWidth - w - 8,
			rect.left > w + 18 ? rect.left - w - 10 : rect.right + 10,
		),
	)}px`;
	tip.style.top = `${Math.max(
		8,
		Math.min(innerHeight - hgt - 8, rect.top + (rect.height - hgt) / 2),
	)}px`;
}
document.addEventListener("pointerover", show);
document.addEventListener("focusin", show);
document.addEventListener("pointerout", (e) => {
	if (!current?.contains(e.relatedTarget as Node)) hide();
});
for (const type of ["pointerdown", "focusout", "keydown", "scroll"])
	document.addEventListener(type, hide, true);
window.addEventListener("resize", hide);
