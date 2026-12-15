// Chamfered 48 × 64 lettering cut for the two-line workshop sign.
const glyphs: Record<string, string> = {
	D: "M0 0H36L48 12V52L36 64H0ZM16 14V50H29L32 47V17L29 14Z",
	R: "M0 0H39L48 9V32L40 40L49 64H31L23 43H16V64H0ZM16 14V29H30L32 27V16L30 14Z",
	A: "M0 64L11 0H37L48 64H31L30 52H18L16 64ZM19 39H29L25 14H23Z",
	P: "M0 0H39L48 9V36L39 45H16V64H0ZM16 14V31H30L32 29V16L30 14Z",
	S: "M9 0H39L48 9V20H32V14H16V24L40 29L48 37V55L39 64H9L0 55V44H16V50H32V41L8 36L0 28V9Z",
	L: "M0 0H16V49H46V64H0Z",
	B: "M0 0H39L48 9V26L42 32L48 38V55L39 64H0ZM16 13V25H30L32 23V15L30 13ZM16 38V51H30L32 49V40L30 38Z",
	E: "M0 0H46V14H16V25H41V38H16V50H46V64H0Z",
	F: "M0 0H46V14H16V26H41V40H16V64H0Z",
	N: "M0 64V0H16L33 32V0H48V64H33L15 31V64Z",
};
const line = (word: string, x: number, y: number, color: string) =>
	`<g fill="${color}" transform="translate(${x} ${y})">${[...word].map((ch, i) =>
		`<path transform="translate(${i * 54} 0)" d="${glyphs[ch]}"/>`
	).join("")}</g>`;
export const wordmark = `<h1 class="brand" aria-label="DrapsLabs Defense">
<svg viewBox="-5 -5 490 157" fill-rule="evenodd" aria-hidden="true">
<g id="lettering">
${line("DRAPS", 0, 0, "#fff7e2")}${line("LABS", 270, 0, "#56f5cf")}
${line("DEFENSE", 54, 77, "#ffb936")}
<path fill="#ffb936" d="M0 127L12 91H25L13 127ZM20 127L32 91H45L33 127ZM435 127L447 91H460L448 127ZM455 127L467 91H480L468 127Z"/>
</g></svg></h1>`;
