// Onthouden of de nieuwsbriefpopup (src/lib/NieuwsbriefPopup.svelte) nog mag verschijnen.
// Alleen in de browser van de bezoeker (localStorage); er gaat niets naar de server.
// localStorage kan ontbreken of geblokkeerd zijn (privévenster, strenge instellingen):
// dan gooien we geen fout, maar tonen we de popup voor de zekerheid niet.

const SLEUTEL = 'ticketmaatje-nieuwsbrief-popup';
export const NIET_TONEN_DAGEN = 30;

function lees() {
	try {
		return JSON.parse(localStorage.getItem(SLEUTEL) ?? 'null');
	} catch {
		return undefined; // geen toegang: behandelen als "niet tonen"
	}
}

function schrijf(waarde) {
	try {
		localStorage.setItem(SLEUTEL, JSON.stringify(waarde));
	} catch {
		// Geen opslag mogelijk: dan komt de popup bij een volgende pagina gewoon niet,
		// omdat lees() ook faalt.
	}
}

/** Mag de popup nu verschijnen? (Niet als hij in de afgelopen 30 dagen gesloten is of als je al aangemeld bent.) */
export function popupMagVerschijnen() {
	const opgeslagen = lees();
	if (opgeslagen === undefined) return false;
	if (!opgeslagen) return true;
	if (opgeslagen.aangemeld) return false;
	const tot = Date.parse(opgeslagen.nietTonenTot ?? '');
	return Number.isNaN(tot) || Date.now() > tot;
}

/** Na sluiten: 30 dagen niet meer tonen. */
export function popupGesloten() {
	schrijf({ nietTonenTot: new Date(Date.now() + NIET_TONEN_DAGEN * 864e5).toISOString() });
}

/** Na aanmelden (popup of /nieuwsbrief): niet meer tonen op dit apparaat. */
export function nieuwsbriefAangemeld() {
	schrijf({ aangemeld: true, nietTonenTot: new Date(Date.now() + NIET_TONEN_DAGEN * 864e5).toISOString() });
}
