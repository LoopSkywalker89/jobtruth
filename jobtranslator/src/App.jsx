import { useState, useEffect, useRef } from "react";
import "./App.css";

function parseMarkdown(text) {
  return text
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`)
    .replace(/^---$/gm, '<hr>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul]|<hr|<\/p|<p)(.+)$/gm, '<p>$1</p>')
    .replace(/<p><\/p>/g, '')
    .replace(/<p>(<[hul])/g, '$1')
    .replace(/(<\/[hul][^>]*>)<\/p>/g, '$1');
}

const EXAMPLES = [
  "Digital Transformation Lead — guiderà la journey verso un futuro data-driven, orchestrando sinergie cross-funzionali con un approccio agile e human-centered.",
  "Cercasi figura junior con 5 anni di esperienza, laurea magistrale, conoscenza di 12 framework. Offriamo stage. Zona industriale non servita da mezzi.",
  "Sales Account Manager per azienda leader nel settore. Retribuzione variabile legata ai risultati. Smart working occasionale. Auto aziendale (solo per trasferte obbligatorie).",
];

export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [charCount, setCharCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(0);
  const outputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    setCharCount(input.length);
  }, [input]);

  useEffect(() => {
    if (output && outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [output]);

  const handleTranslate = async () => {
    if (!input.trim() || input.trim().length < 20) {
      setError("Incolla un'offerta un po' più lunga, dai.");
      return;
    }
    setError("");
    setOutput("");
    setLoading(true);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: input }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore sconosciuto");
      setOutput(data.translation);
    } catch (err) {
      setError(err.message || "Qualcosa è andato storto. Riprovaci.");
    } finally {
      setLoading(false);
    }
  };

  const handleExample = () => {
    setInput(EXAMPLES[exampleIndex % EXAMPLES.length]);
    setExampleIndex((i) => i + 1);
    setOutput("");
    setError("");
    textareaRef.current?.focus();
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleClear = () => {
    setInput("");
    setOutput("");
    setError("");
    textareaRef.current?.focus();
  };

  return (
    <div className="app">
      <div className="noise" />

      <header className="header">
        <div className="header-inner">
          <div className="logo-area">
            <span className="logo-icon">📋</span>
            <div>
              <h1 className="site-title">JobTruth</h1>
              <p className="site-tagline">Quello che l'offerta voleva davvero dire</p>
            </div>
          </div>
          <div className="header-badge">Beta</div>
        </div>
      </header>

      <main className="main">
        <section className="hero">
          <p className="hero-text">
            Incolla un'offerta di lavoro.<br />
            Noi togliamo il corporate speak.<br />
            <span className="hero-accent">La realtà fa meno male se fa ridere.</span>
          </p>
        </section>

        <div className="card input-card">
          <div className="card-header">
            <span className="card-label">L'OFFERTA ORIGINALE</span>
            <div className="card-actions-top">
              <button className="btn-ghost" onClick={handleExample} title="Carica esempio">
                Esempio
              </button>
              {input && (
                <button className="btn-ghost btn-danger" onClick={handleClear}>
                  Svuota
                </button>
              )}
            </div>
          </div>
          <textarea
            ref={textareaRef}
            className="textarea"
            placeholder="Incolla qui l'offerta di lavoro... Titolo, responsabilità, requisiti, quello che hai."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={4000}
          />
          <div className="textarea-footer">
            <span className={`char-count ${charCount > 3500 ? "char-warn" : ""}`}>
              {charCount}/4000
            </span>
            <button
              className="btn-primary"
              onClick={handleTranslate}
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <span className="loading-inner">
                  <span className="spinner" />
                  Traducendo...
                </span>
              ) : (
                "Traduci la verità →"
              )}
            </button>
          </div>
          {error && <div className="error-msg">⚠️ {error}</div>}
        </div>

        {loading && (
          <div className="loading-card">
            <div className="loading-dots">
              <span /><span /><span />
            </div>
            <p>Smascheramento corporate speak in corso…</p>
          </div>
        )}

        {output && (
          <div className="card output-card" ref={outputRef}>
            <div className="card-header">
              <span className="card-label card-label-result">LA VERITÀ</span>
              <button
                className={`btn-ghost ${copied ? "btn-success" : ""}`}
                onClick={handleCopy}
              >
                {copied ? "✓ Copiato!" : "Copia"}
              </button>
            </div>
            <div
              className="output-content"
              dangerouslySetInnerHTML={{ __html: parseMarkdown(output) }}
            />
          </div>
        )}
      </main>

      <footer className="footer">
        <p>
          Fatto con sarcasmo costruttivo e un pizzico di Claude AI.{" "}
          <span className="footer-note">Nessun recruiter è stato maltrattato.</span>
        </p>
        <a
          className="bmc-btn"
          href="https://buymeacoffee.com/jobtruth"
          target="_blank"
          rel="noopener noreferrer"
        >
          ☕ Offrimi un caffè
        </a>
      </footer>
    </div>
  );
}
