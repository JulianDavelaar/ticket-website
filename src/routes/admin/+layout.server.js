// De toegang tot /admin wordt geregeld in src/hooks.server.js.
// Hier geven we alleen door of je bent ingelogd (voor de navigatiebalk).
export function load({ locals }) {
	return { isAdmin: locals.isAdmin };
}
