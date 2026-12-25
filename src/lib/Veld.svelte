<!--
	Eén formulierveld: label, invoer en eventueel een foutmelding, goed aan elkaar gekoppeld
	voor schermlezers. Alles wat hier niet bij naam staat (type, placeholder, min …) gaat
	rechtstreeks naar de <input>. Iets anders dan een <input>? Geef een snippet mee:
	  <Veld label="Dag">{#snippet children(attributen)}<select {...attributen}>…{/snippet}</Veld>
-->
<script>
	/** @type {{ label: string, name: string, optioneel?: boolean | string, fout?: string, children?: import('svelte').Snippet<[object]> } & Record<string, any>} */
	let { label, name, optioneel = false, fout, children, ...rest } = $props();

	const id = $props.id(); // uniek, ook met meerdere formulieren op één pagina
	const attributen = $derived({
		id,
		name,
		required: !optioneel,
		'aria-invalid': fout ? 'true' : undefined,
		'aria-describedby': fout ? `${id}-fout` : undefined
	});
</script>

<div class="veld">
	<label for={id}>
		{label}
		{#if optioneel}<span class="optioneel">({optioneel === true ? 'optioneel' : optioneel})</span>{/if}
	</label>
	{#if children}{@render children(attributen)}{:else}<input {...attributen} {...rest} />{/if}
	{#if fout}<p class="veld-fout" id="{id}-fout">{fout}</p>{/if}
</div>
