<script lang="ts">
  import type { Testi } from '../i18n/it';
  import { sfondo, stemma } from '../themes/polo-nord/grafica';

  let { t, nome, credito, etichetta, accolta, avvisi, timbrata }: {
    t: Testi; nome: string; credito: number; etichetta: string; accolta: boolean; avvisi: boolean; timbrata: boolean;
  } = $props();

  const cornice = sfondo(595, 842, 800);
</script>

<!-- Decorativa: gli stessi dati sono già scritti nella pagina. -->
<div class="mini" class:avvisi={accolta && avvisi} aria-hidden="true">
  <div class="pagina-mini">
    <div class="cornice">{@html cornice}</div>
    <div class="testo-mini">
      <div class="ente"><span>{@html stemma()}</span>{t.pdf.ente}</div>
      <p class="titolo-mini">{accolta ? t.pdf.titolo : t.pdf.diniego.titolo}</p>
      <p class="nome-mini">{nome}</p>
      <p class="formula-mini">{accolta ? t.pdf.dichiara : t.pdf.diniego.dispone}</p>
      {#if accolta}<p class="credito-mini"><b>{credito}</b>{etichetta}</p>{/if}
      <i></i><i></i><i></i><i></i>
    </div>
    {#if timbrata}<p class="timbro">{accolta ? t.form.timbro : t.form.timbroNo}</p>{/if}
  </div>
</div>