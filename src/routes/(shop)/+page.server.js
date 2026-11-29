// Homepage: alle komende events, met de laagste prijs van de nog beschikbare tickets.
import { haalKomendeEventsOp } from '#lib/server/events.js';

export async function load() {
	return { events: await haalKomendeEventsOp() };
}
