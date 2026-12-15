// Original vector symbols for the workshop. Each path owns one silhouette.
// Lit notches show the tier the player is buying.
export const accents = ["55edff", "cf9bff", "ff9953"];
const art = [
	'<circle cx="24" cy="22" r="13"/><path d="M24 4v11m0 14v11M6 22h11m14 0h11"/><circle cx="24" cy="22" r="2"/>',
	'<path d="M7 10l12 12L7 34m12-24 12 12-12 12m12-24 12 12-12 12"/>',
	'<path d="M7 12h19l15 10-15 10H7zm7 1v18m12-18v18M4 7h9M4 37h9"/>',
	'<path d="M5 10l21 12L5 34m21-12h17M20 7q11 15 0 30"/><circle cx="36" cy="22" r="5"/>',
	'<path d="M4 22h13l10-14 10 14-10 14-10-14m11 0 15-13M28 22h16M28 22l15 13"/>',
	'<path d="M22 4Q43 20 36 32Q26 44 13 34Q3 24 15 13l2 10Q25 17 22 4ZM24 25q-10 11 0 13 10-2 0-13Z"/>',
	'<path d="M24 4v36M9 13l30 18M9 31l30-18M18 8l6 5 6-5M18 36l6-5 6 5M9 20l7-3-1-7M33 34l-1-7 7-3"/>',
	'<path d="M5 19h11v8H5zM21 18L38 6M21 22h21M21 26l17 12"/><circle cx="31" cy="13" r="2"/><circle cx="31" cy="31" r="2"/>',
	'<path d="M10 14l14-6 14 6v10q-2 10-14 15Q12 34 10 24Zm17-5-7 13h8l-6 15"/>',
	'<path d="M8 23a16 16 0 0 1 29-10l-1-8m1 8h-9M40 21a16 16 0 0 1-29 10l1 8m-1-8h9"/><circle cx="24" cy="22" r="6"/>',
	'<path d="M16 6h16M20 6v12L8 36h32L28 18V6M14 27h20"/><circle cx="24" cy="22" r="1"/>',
	'<path d="M6 13l18-8 18 8v18l-18 8-18-8zM6 13l18 8 18-8M24 21v18m-9-30 18 8v8"/>',
];
export function badge(k: number, p: number, level: number) {
	const tiers = [0, 0, 0];
	tiers[p] = level;
	const color = `#${accents[p]}`;
	return `<span class="emblem" style="--accent:${color}"><img alt="" data-model="${[k, ...tiers].join()}"><svg aria-hidden="true" viewBox="0 0 48 50" width="46" height="48"><g fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${art[[0, 1, 2, 3, 2, 0, 1, 3, 1, 0, 2, 1, 0, 0, 0, 0, 0, 3, 2, 1][k] * 3 + p]}</g>${Array.from({ length: 5 }, (_, i) => `<rect y="44" x="${3 + 9 * i}" width="7" height="4" rx="1" fill="${i < level ? color : "#485978"}"/>`).join("")}</svg></span>`;
}
