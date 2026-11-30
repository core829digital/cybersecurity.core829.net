/* --------------------------------------------------------------------------
   Preselezione dal link: /contatti?servizio=completo&tipo=agenzia#richiesta
   -------------------------------------------------------------------------- */
function initPrefill() {
  const form = $("[data-request-form]");
  if (!form) return;
  const q = new URLSearchParams(location.search);
  const set = (name, value) => {
    const el = form.elements[name];
    if (el && value && [...el.options].some((o) => o.value === value)) el.value = value;
  };
  set("servizio", q.get("servizio"));
  set("tipo", q.get("tipo"));
  if (location.hash === "#richiesta" && matchMedia("(hover: hover)").matches) {
    setTimeout(() => $("#f-nome")?.focus({ preventScroll: true }), 600);
  }
}

/* --------------------------------------------------------------------------
   Modulo di richiesta
   -------------------------------------------------------------------------- */
function initForm() {
  const form = $("[data-request-form]");
  if (!form) return;
  const status = $("[data-form-status]", form);
  const submit = $("[data-submit]", form);
  const label = $("[data-submit-label]", form);
  const done = $("[data-form-done]", form);

  const setError = (name, msg) => {
    const err = $(`#e-${name}`, form);
    const input = form.elements[name];
    const field = input?.closest(".field");
    field?.classList.toggle("is-invalid", !!msg);
    if (err) err.textContent = msg || "";
    if (input) {
      if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", `e-${name}`); }
      else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
    }
  };

  const MSG = L({
    it: {
      nome: "Inserisci nome e cognome.", azienda: "Inserisci il nome dell'azienda.", email: "Inserisci un indirizzo email valido.",
      telefono: "Il numero può contenere solo cifre, spazi e +.", target: "Inserisci l'indirizzo da testare, es. www.tuosito.it",
      tipo: "Seleziona il tipo di sistema.",
      autorizzazione: "Possiamo testare solo sistemi di cui sei titolare o per cui hai l'autorizzazione del titolare.",
      privacy: "Per inviare la richiesta serve il consenso all'informativa.",
      check: "Controlla i campi evidenziati.", sending: "Invio in corso…", send: "Invia richiesta",
      error: "Si è verificato un errore. Riprova.", offline: "Connessione non riuscita. Riprova o scrivici a hello@core829.net.",
    },
    en: {
      nome: "Enter your full name.", azienda: "Enter your company name.", email: "Enter a valid email address.",
      telefono: "The number can only contain digits, spaces and +.", target: "Enter the address to test, e.g. www.yoursite.com",
      tipo: "Select the type of system.",
      autorizzazione: "We can only test systems you own or are authorised by the owner to have tested.",
      privacy: "To send the request you need to accept the privacy notice.",
      check: "Check the highlighted fields.", sending: "Sending…", send: "Send request",
      error: "Something went wrong. Please try again.", offline: "Connection failed. Try again or email us at hello@core829.net.",
    },
    ro: {
      nome: "Introdu numele și prenumele.", azienda: "Introdu numele companiei.", email: "Introdu o adresă de email validă.",
      telefono: "Numărul poate conține doar cifre, spații și +.", target: "Introdu adresa de testat, de ex. www.siteultau.ro",
      tipo: "Selectează tipul de sistem.",
      autorizzazione: "Putem testa doar sisteme pe care le deții sau pentru care ai autorizarea titularului.",
      privacy: "Pentru a trimite cererea trebuie să accepți informarea privind confidențialitatea.",
      check: "Verifică câmpurile evidențiate.", sending: "Se trimite…", send: "Trimite cererea",
      error: "A apărut o eroare. Încearcă din nou.", offline: "Conexiune eșuată. Încearcă din nou sau scrie-ne la hello@core829.net.",
    },
    de: {
      nome: "Bitte Vor- und Nachnamen eingeben.", azienda: "Bitte den Firmennamen eingeben.", email: "Bitte eine gültige E-Mail-Adresse eingeben.",
      telefono: "Die Nummer darf nur Ziffern, Leerzeichen und + enthalten.", target: "Bitte die zu testende Adresse eingeben, z. B. www.ihreseite.de",
      tipo: "Bitte die Art des Systems auswählen.",
      autorizzazione: "Wir testen nur Systeme, deren Inhaber Sie sind oder für die Sie die Erlaubnis des Inhabers haben.",
      privacy: "Zum Senden der Anfrage ist die Zustimmung zur Datenschutzerklärung nötig.",
      check: "Bitte die markierten Felder prüfen.", sending: "Wird gesendet…", send: "Anfrage senden",
      error: "Ein Fehler ist aufgetreten. Bitte erneut versuchen.", offline: "Verbindung fehlgeschlagen. Bitte erneut versuchen oder an hello@core829.net schreiben.",
    },
  });

  const RULES = {
    nome: (v) => (v.trim().length < 2 ? MSG.nome : ""),
    azienda: (v) => (v.trim().length < 2 ? MSG.azienda : ""),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : MSG.email),
    telefono: (v) => (v && !/^[\d\s+().\-/]+$/.test(v) ? MSG.telefono : ""),
    target: (v) => (/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(:\d+)?([/?#].*)?$/i.test(v.trim()) ? "" : MSG.target),
    tipo: (v) => (v ? "" : MSG.tipo),
  };

  const CHECKS = { autorizzazione: MSG.autorizzazione, privacy: MSG.privacy };
  const FIELDS = [...Object.keys(RULES), ...Object.keys(CHECKS)];

  const validateField = (name) => {
    if (CHECKS[name]) {
      const msg = form.elements[name].checked ? "" : CHECKS[name];
      setError(name, msg);
      return !msg;
    }
    const rule = RULES[name];
    if (!rule) return true;
    const msg = rule(form.elements[name].value);
    setError(name, msg);
    return !msg;
  };

  FIELDS.forEach((name) => {
    const el = form.elements[name];
    el?.addEventListener("blur", () => { if (el.value || el.closest(".field").classList.contains("is-invalid")) validateField(name); });
    el?.addEventListener("change", () => { if (el.closest(".field").classList.contains("is-invalid")) validateField(name); });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    status.classList.remove("is-error");
    const ok = FIELDS.map(validateField).every(Boolean);
    if (!ok) {
      status.textContent = MSG.check;
      status.classList.add("is-error");
      form.querySelector(".is-invalid input, .is-invalid select")?.focus();
      return;
    }

    const f = form.elements;
    const payload = {
      nome: f.nome.value, azienda: f.azienda.value, email: f.email.value, telefono: f.telefono.value,
      target: f.target.value, tipo: f.tipo.value, servizio: f.servizio.value, messaggio: f.messaggio.value,
      autorizzazione: f.autorizzazione.checked, privacy: f.privacy.checked, fax: f.fax.value, elapsed_ms: Math.round(performance.now() - T0),
      lang: LANG,
    };

    submit.classList.add("is-loading");
    submit.setAttribute("aria-busy", "true");
    label.textContent = MSG.sending;
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        done.hidden = false;
        done.focus();
        form.reset();
        return;
      }
      if (data.errors) Object.entries(data.errors).forEach(([k, m]) => setError(k, m));
      status.textContent = data.message || MSG.error;
      status.classList.add("is-error");
    } catch {
      status.textContent = MSG.offline;
      status.classList.add("is-error");
    } finally {
      submit.classList.remove("is-loading");
      submit.removeAttribute("aria-busy");
      label.textContent = MSG.send;
    }
  });
}
