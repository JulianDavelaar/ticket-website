// Draait bij ELK verzoek aan de server (pagina's, navigatie, form actions).
// Hier lezen en valideren we de winkelwagen, zodat elke load-functie en action
// via `locals` een actuele, gecontroleerde winkelwagen heeft.
import { laadWinkelwagen } from '#lib/server/winkelwagen.js';

export async function handle({ event, resolve }) {
	const { tickets, verwijderd } = await laadWinkelwagen(event.cookies);

	event.locals.winkelwagen = tickets;
	event.locals.verwijderdUitWinkelwagen = verwijderd;

	return resolve(event);
}
