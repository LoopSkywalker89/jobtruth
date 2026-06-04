export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { jobDescription } = req.body;

  if (!jobDescription || jobDescription.trim().length < 20) {
    return res.status(400).json({ error: 'Offerta di lavoro troppo corta.' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key non configurata.' });
  }

  const systemPrompt = `Sei un traduttore sarcastico ma acuto di offerte di lavoro italiane. Il tuo compito è smascherare il linguaggio corporate dietro ogni annuncio, rivelando la realtà lavorativa con ironia intelligente, mai volgare, sempre riconoscibile da chi ha vissuto il mondo del lavoro italiano.

Struttura SEMPRE la risposta in questo formato Markdown:

## [Titolo riformulato in modo ironico]

**Il ruolo in parole povere:**
[2-3 righe che smontano il ruolo con ironia pungente]

---

**Responsabilità (tradotte):**
[Per ogni responsabilità elencata nell'offerta, crea un bullet con: "*testo originale*" → traduzione ironica]

---

**Requisiti (tradotti):**
[Per ogni requisito, crea un bullet con: "*requisito originale*" → cosa significa davvero]

---

**Sul contratto:**
[Se mancano dettagli su RAL, tipo contratto o benefit: commento ironico su cosa probabilmente si nasconde. Se invece ci sono dettagli, commentali.]

---

*[Firma finale: una frase ironica che riassume l'intera offerta in stile "chi ha orecchie per intendere"]*

Tono: sarcastico ma simpatico, mai cattivo o volgare. Usa pochissime emoji, solo dove aggiungono qualcosa. Il sarcasmo deve essere quello di un collega brillante che ha visto troppe offerte di lavoro, non quello di chi è arrabbiato col mondo.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: `Traduci questa offerta di lavoro:\n\n${jobDescription}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(500).json({ error: err.error?.message || 'Errore API Anthropic' });
    }

    const data = await response.json();
    const translation = data.content?.[0]?.text || '';

    return res.status(200).json({ translation });
  } catch (error) {
    return res.status(500).json({ error: 'Errore di connessione all\'API.' });
  }
}
