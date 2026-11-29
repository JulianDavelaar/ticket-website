// Elk event krijgt een eigen kleurverloop, berekend uit de slug: altijd dezelfde
// kleur voor hetzelfde event, zonder logo's of posters (auteursrecht).
// Verzadiging en lichtheid zijn zo gekozen dat witte tekst er bij ELKE tint
// goed leesbaar op is (minstens 4,5:1, getest voor alle 360 tinten).

export function eventVerloop(slug) {
	let hash = 0;
	for (const teken of String(slug)) hash = (hash * 31 + teken.charCodeAt(0)) >>> 0;
	const tint = hash % 360;
	return `linear-gradient(135deg, hsl(${tint} 55% 30%), hsl(${(tint + 35) % 360} 60% 20%))`;
}

const dag = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', timeZone: 'Europe/Amsterdam' });
const maand = new Intl.DateTimeFormat('nl-NL', { month: 'short', timeZone: 'Europe/Amsterdam' });
const weekdag = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', timeZone: 'Europe/Amsterdam' });

/** "2027-06-12T10:00Z" → { dag: "12", maand: "jun", weekdag: "za" } voor het datumblok */
export function datumBlok(iso) {
	const d = new Date(iso);
	return {
		dag: dag.format(d),
		maand: maand.format(d).replace('.', ''),
		weekdag: weekdag.format(d).replace('.', '')
	};
}
