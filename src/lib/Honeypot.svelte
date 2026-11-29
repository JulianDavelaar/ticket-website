<!--
	Honeypot tegen spambots: een veld dat voor mensen onzichtbaar is (ook voor
	schermlezers, en je kunt er niet naartoe tabben). Bots vullen het vaak wel in;
	de server negeert het formulier dan stilletjes. Zie src/lib/server/formulieren.js.
-->
<div class="honeypot" aria-hidden="true">
	<label>
		Laat dit veld leeg
		<input type="text" name="website" tabindex="-1" autocomplete="off" />
	</label>
</div>

<style>
	/* Niet display:none: sommige bots slaan verborgen velden dan over. */
	.honeypot {
		position: absolute;
		left: -10000px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
</style>
