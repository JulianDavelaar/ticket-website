// Zoeken in de beschikbare events: op naam (dus ook artiest) of plaats/zaal.
// Mag zowel op de server (homepage) als in de browser (suggesties onder de zoekbalk)
// draaien, zodat beide precies hetzelfde vinden.

/** Hoofdletters en accenten maken niet uit: "Rotterdám" → "rotterdam". */
function normaal(tekst) {
	return String(tekst ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Events waarvan naam of locatie ALLE woorden van de zoekterm bevat
 * ("lowlands biddinghuizen" vindt Lowlands in Biddinghuizen).
 * @template {{ naam: string, locatie: string }} E
 * @param {E[]} events
 * @param {string} zoekterm
 * @returns {E[]}
 */
export function zoekEvents(events, zoekterm) {
	const woorden = normaal(zoekterm).split(' ').filter(Boolean);
	if (woorden.length === 0) return events;
	return events.filter((event) => {
		const tekst = normaal(`${event.naam} ${event.locatie}`);
		return woorden.every((woord) => tekst.includes(woord));
	});
}
