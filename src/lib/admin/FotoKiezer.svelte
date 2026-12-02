<!--
	Stockfoto kiezen in de admin: kleine voorbeeldjes per categorie, als radioknoppen
	(werkt met toetsenbord en zonder JavaScript). "Geen foto" = kleurverloop met de naam.
	De foto's staan in src/lib/afbeeldingen.js (FOTOBIBLIOTHEEK).
-->
<script>
	import { FOTOBIBLIOTHEEK, CATEGORIEEN, kleinPad } from '#lib/afbeeldingen.js';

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

<fieldset class="fotokiezer">
	<legend>{legenda}</legend>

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
