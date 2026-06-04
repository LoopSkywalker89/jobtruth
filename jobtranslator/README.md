# JobTruth 📋

> Traduttore sarcastico di offerte di lavoro. Dal corporate speak alla realtà.

## Stack

- **Frontend**: React + Vite
- **Backend**: Vercel Serverless Function (`/api/translate.js`)
- **AI**: Anthropic Claude API (claude-sonnet-4)
- **Hosting**: Vercel (gratis)

---

## Deploy su Vercel (5 minuti)

### 1. Prerequisiti
- Account [GitHub](https://github.com) (gratis)
- Account [Vercel](https://vercel.com) (gratis, login con GitHub)
- API Key Anthropic → [console.anthropic.com](https://console.anthropic.com)

### 2. Metti il progetto su GitHub
```bash
cd jobtruth
git init
git add .
git commit -m "Initial commit"
# Crea un repo su github.com, poi:
git remote add origin https://github.com/TUO_USERNAME/jobtruth.git
git push -u origin main
```

### 3. Deploy su Vercel
1. Vai su [vercel.com](https://vercel.com) → **Add New Project**
2. Importa il repo GitHub appena creato
3. Vercel rileva automaticamente Vite → clicca **Deploy**

### 4. Aggiungi la API Key (IMPORTANTE)
1. Nel progetto Vercel → **Settings** → **Environment Variables**
2. Aggiungi:
   - **Name**: `ANTHROPIC_API_KEY`
   - **Value**: la tua API key (`sk-ant-...`)
   - **Environments**: Production ✓, Preview ✓
3. Clicca **Save**
4. Vai su **Deployments** → rideploya l'ultimo deployment (o fai un nuovo push)

### 5. Il sito è live! 🎉
Vercel ti dà un URL tipo `jobtruth.vercel.app` — puoi anche collegare un dominio custom.

---

## Sviluppo locale

```bash
npm install

# Crea file .env.local con la tua API key:
echo "ANTHROPIC_API_KEY=sk-ant-xxx" > .env.local

# Avvia dev server (frontend su :5173, api su :3000 via proxy)
npm run dev
```

> Nota: per testare le serverless function in locale installa `vercel-cli`:
> ```bash
> npm i -g vercel
> vercel dev
> ```

---

## Costi stimati

| Utilizzo | Costo API Anthropic |
|----------|-------------------|
| 100 traduzioni/mese | ~$0.15 |
| 1.000 traduzioni/mese | ~$1.50 |
| 10.000 traduzioni/mese | ~$15 |

*Basato su ~500 token input + ~800 token output per chiamata con claude-sonnet-4*

L'hosting Vercel è **gratuito** fino a 100GB bandwidth e 100k invocazioni serverless/mese.

---

## Personalizzazione

Il tono e la struttura dell'output si controllano dal **system prompt** in `/api/translate.js`.
Modifica `systemPrompt` per cambiare stile, aggiungere sezioni, cambiare il formato.

---

## Struttura progetto

```
jobtruth/
├── api/
│   └── translate.js      # Serverless function → Anthropic API
├── src/
│   ├── App.jsx            # Componente principale
│   ├── App.css            # Stili
│   └── main.jsx           # Entry point
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.js
└── vercel.json
```
