// Voor use:enhance op de formulieren van de homepage: na het versturen de bevestiging of
// het eerste foute veld in beeld brengen. Op een telefoon staat dat vaak buiten beeld.

/** @type {import('@sveltejs/kit').SubmitFunction} */
export const verstuur = ({ formElement }) => {
	const blok = formElement.parentElement;
	return async ({ update }) => {
		await update();
		const doel = /** @type {HTMLElement | null} */ (blok?.querySelector('[aria-invalid="true"], [role="status"], [role="alert"]'));
		doel?.focus({ preventScroll: true });
		doel?.scrollIntoView({ block: 'center' });
	};
};
