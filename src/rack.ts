import { colors } from "./art";
import { categories, roles, names, cost } from "./towers";
import type { Game } from "./sim";
export function rack(profile?: Game) {
	return categories
		.map(
			({ name, ids }) =>
				`<div class="category"><h3>${name}</h3>${ids
					.map((k) => {
						const metric = profile
							? `${Math.floor(profile.xp[k])} XP`
							: `${cost[k]} g`;
						const tiers = profile?.plans[k].reduce((a, b) => a + b, 0);
						return `<button class="shop" id="${profile ? "tab" : "buy"}${k}" style="--paint:#${colors[k]}" data-tip="${names[k]} • ${roles[k]}"><img alt="" data-model="${k},0,0,0"><span>${k === 18 ? "≈ " : k === 9 ? "◈ " : ""}${names[k]}</span><b>${metric}</b>${profile ? `<small>${tiers}/15</small>` : ""}</button>`;
					})
					.join("")}</div>`,
		)
		.join("");
}
