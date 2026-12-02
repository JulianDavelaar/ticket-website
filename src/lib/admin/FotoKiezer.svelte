<!--
	Stockfoto kiezen in de admin: kleine voorbeeldjes per categorie, als radioknoppen
	(werkt met toetsenbord en zonder JavaScript). "Geen foto" = kleurverloop met de naam.
	De foto's staan in src/lib/afbeeldingen.js (FOTOBIBLIOTHEEK).

	Eigen foto: plakken (Ctrl+V ergens in dit vak) of een bestand kiezen. De browser
	verkleint hem, stuurt hem naar POST /admin/fotos (Supabase Storage) en kiest hem
	meteen. Daarna nog wel op "Opslaan" klikken bij het formulier zelf.
-->
<script>
	import { FOTOBIBLIOTHEEK, CATEGORIEEN, kleinPad, bibliotheekFoto, UPLOAD_PATROON } from '#lib/afbeeldingen.js';

	/**
	 * @type {{ naam?: string, waarde?: string, legenda?: string, categorieen?: string[], geenTekst?: string }}
	 * categorieen: welke groepen tonen (standaard alle)
	 */
	let {
		naam = 'afbeelding',
		waarde = '',
		legenda = 'Foto',
		categorieen = Object.keys(CATEGORIEEN),
		geenTekst = 'Geen foto'
	} = $props();

	let gekozen = $state('');
	$effect.pre(() => {
		gekozen = waarde ?? '';
	});

	// ── Eigen foto's (plakken of kiezen) ──
	/** @type {string[]} geüploade waarden ('upload-<uuid>') die hier als keuze staan */
	let eigen = $state([]);
	$effect.pre(() => {
		if (UPLOAD_PATROON.test(waarde ?? '') && !eigen.includes(waarde)) eigen = [waarde, ...eigen];
	});
	let bezig = $state(false);
	let status = $state('');
	let fout = $state('');

	/** Verkleint een afbeelding in de browser tot WebP (of JPG als de browser geen WebP kan maken). */
	async function verklein(bestand, maxBreedte) {
		const beeld = await createImageBitmap(bestand);
		const schaal = Math.min(1, maxBreedte / beeld.width, maxBreedte / beeld.height);
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(beeld.width * schaal);
		canvas.height = Math.round(beeld.height * schaal);
		canvas.getContext('2d').drawImage(beeld, 0, 0, canvas.width, canvas.height);
		beeld.close();
		const maak = (type) => new Promise((klaar) => canvas.toBlob(klaar, type, 0.82));
		const webp = await maak('image/webp');
		return webp?.type === 'image/webp' ? webp : await maak('image/jpeg');
	}

	async function verwerk(bestand) {
		fout = '';
		if (!bestand || !bestand.type.startsWith('image/')) {
			fout = 'Dat is geen afbeelding. Kopieer een foto (of kies een bestand) en probeer opnieuw.';
			return;
		}
		bezig = true;
		status = 'Foto wordt verkleind en opgeslagen…';
		try {
			const formData = new FormData();
			formData.append('groot', await verklein(bestand, 1600), 'groot');
			formData.append('klein', await verklein(bestand, 480), 'klein');
			const antwoord = await fetch('/admin/fotos', {
				method: 'POST',
				body: formData,
				headers: { accept: 'application/json' }
			});
			const resultaat = await antwoord.json().catch(() => ({}));
			if (!antwoord.ok || !resultaat.waarde) throw new Error(resultaat.melding ?? 'Opslaan mislukte.');
			eigen = [resultaat.waarde, ...eigen];
			gekozen = resultaat.waarde;
			status = 'Foto toegevoegd en gekozen. Vergeet niet op te slaan.';
		} catch (e) {
			status = '';
			fout = e instanceof Error && e.message ? e.message : 'Opslaan mislukte. Probeer het opnieuw.';
		} finally {
			bezig = false;
		}
	}

	/** Ctrl+V ergens binnen de fotokiezer */
	function bijPlakken(event) {
		const item = [...(event.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
		if (!item) return; // gewone tekst plakken: niets doen
		event.preventDefault();
		verwerk(item.getAsFile());
	}

	/** Knop "Plakken": leest het klembord (de browser vraagt soms eerst toestemming) */
	async function plakKnop() {
		fout = '';
		try {
			for (const item of await navigator.clipboard.read()) {
				const type = item.types.find((t) => t.startsWith('image/'));
				if (type) return verwerk(new File([await item.getType(type)], 'geplakt', { type }));
			}
			fout = 'Er staat geen afbeelding op het klembord. Kopieer eerst een foto.';
		} catch {
			fout = 'De browser liet het klembord niet lezen. Klik in het plakvak en druk op Ctrl+V.';
		}
	}

	function bijKiezen(event) {
		const bestand = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (bestand) verwerk(bestand);
	}

	const groepen = $derived(
		categorieen
			.map((categorie) => ({
				categorie,
				titel: CATEGORIEEN[categorie],
				fotos: FOTOBIBLIOTHEEK.filter((f) => f.categorie === categorie)
			}))
			.filter((g) => g.fotos.length > 0)
	);
</script>

<fieldset class="fotokiezer" onpaste={bijPlakken}>
	<legend>{legenda}</legend>

	<div class="eigen-foto">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="plakvak" tabindex="0" role="group" aria-label="Plakvak: klik hier en druk op Ctrl+V om een foto te plakken">
			<strong>Eigen foto plakken</strong>
			<span>Kopieer een foto, klik hier en druk op <kbd>Ctrl</kbd>+<kbd>V</kbd></span>
		</div>
		<div class="eigen-knoppen">
			<button type="button" onclick={plakKnop} disabled={bezig}>Plakken</button>
			<label class="bestandsknop">
				Bestand kiezen
				<input type="file" accept="image/*" onchange={bijKiezen} disabled={bezig} />
			</label>
		</div>
	</div>
	<p class="eigen-status" role="status" aria-live="polite">{status}</p>
	{#if fout}<p class="admin-melding fout" role="alert">{fout}</p>{/if}

	{#if eigen.length > 0}
		<p class="foto-groep">Eigen foto's</p>
		<div class="foto-raster">
			{#each eigen as id (id)}
				<label class="foto-optie">
					<input type="radio" name={naam} value={id} bind:group={gekozen} />
					<img src={kleinPad(bibliotheekFoto(id))} alt="" width="120" height="80" />
					<span class="visueel-verborgen">Eigen foto</span>
				</label>
			{/each}
		</div>
	{/if}

	<label class="foto-optie foto-geen">
		<input type="radio" name={naam} value="" bind:group={gekozen} />
		<span class="foto-voorbeeld foto-leeg" aria-hidden="true">Aa</span>
		<span class="foto-naam">{geenTekst}</span>
	</label>

	{#each groepen as groep (groep.categorie)}
		<p class="foto-groep">{groep.titel}</p>
		<div class="foto-raster">
			{#each groep.fotos as foto (foto.id)}
				<label class="foto-optie">
					<input type="radio" name={naam} value={foto.id} bind:group={gekozen} />
					<img src={kleinPad(foto)} alt="" width="120" height="80" loading="lazy" />
					<span class="visueel-verborgen">{foto.alt}</span>
				</label>
			{/each}
		</div>
	{/each}
</fieldset>
