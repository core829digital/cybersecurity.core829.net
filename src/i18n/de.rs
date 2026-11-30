//! DEUTSCH: Daten der Seiten (Menü, Preisliste, häufige Fragen, Formularoptionen, Kontakte).

use super::{Lang, NavItem};
use crate::{
    catalog::{FaqGroup, Plan},
    company::{CORE829, Company, Contact, Person},
};

const NAV: &[NavItem] = &[
    NavItem { href: "/de/servizi", label: "Leistungen" },
    NavItem { href: "/de/metodo", label: "Methode" },
    NavItem { href: "/de/vulnerabilita", label: "Schwachstellen" },
    NavItem { href: "/de/report", label: "Bericht" },
    NavItem { href: "/de/prezzi", label: "Preise" },
    NavItem { href: "/de/chi-siamo", label: "Über uns" },
];

const PLANS: &[Plan] = &[
    Plan {
        id: "checkup",
        name: "Check-up",
        price: "490",
        unit: "einmalig",
        audience: "Unternehmenswebsites und kleine Onlineshops",
        features: &[
            "1 Website oder Web-App",
            "Test von außen (Black-Box)",
            "OWASP Top 10 und Konfiguration",
            "Ausnutzungsnachweis für jede Schwachstelle",
            "Bericht auf Englisch oder Italienisch, mit Korrekturen",
        ],
        featured: false,
    },
    Plan {
        id: "completo",
        name: "Vollständiger Pentest",
        price: "1.490",
        unit: "einmalig",
        audience: "Onlineshops, Web-Apps und SaaS-Plattformen",
        features: &[
            "Web-App und zugehörige APIs",
            "Tests mit angemeldeten Nutzern",
            "Zugriffskontrolle und Geschäftslogik",
            "Prüfung durch das CORE829-Team",
            "Technischer Bericht und Management-Zusammenfassung",
            "Kostenloser Retest nach den Korrekturen",
        ],
        featured: true,
    },
    Plan {
        id: "continuo",
        name: "Kontinuierlicher Schutz",
        price: "390",
        unit: "/Monat",
        audience: "Teams mit häufigen Releases",
        features: &[
            "Tests bei jedem größeren Release",
            "Integration mit GitHub oder GitLab",
            "Neue Schwachstellen sofort gemeldet",
            "Monatlicher Risikobericht",
            "Fester Ansprechpartner bei CORE829",
        ],
        featured: false,
    },
];

const FAQ: &[FaqGroup] = &[
    FaqGroup {
        title: "Die Leistung",
        items: &[
            ("Was ist ein Penetrationstest?", "Ein simulierter, autorisierter Angriff auf Ihre Website oder Anwendung. Er deckt Schwachstellen auf, bevor ein echter Angreifer sie findet, mit dem Nachweis, wie sie ausgenutzt werden können, und mit Hinweisen zur Behebung."),
            ("Was ist der Unterschied zu einem automatischen Scanner?", "Ein Scanner meldet, was ein Problem sein könnte, mit vielen Fehlalarmen. Unsere Agenten versuchen dagegen, jede Lücke tatsächlich auszunutzen, und melden sie nur, wenn es gelingt, mit Nachweis. Außerdem berücksichtigen sie die Logik Ihrer Website, zum Beispiel wie Warenkorb, Rollen und Berechtigungen funktionieren."),
            ("Ersetzt das einen manuellen Penetrationstest?", "Für die meisten Websites, Onlineshops und Web-Apps bietet er eine breite Abdeckung in deutlich kürzerer Zeit und zu viel geringeren Kosten. Jedes Ergebnis wird vom CORE829-Team geprüft. Für Systeme mit sehr hohem Risiko ergänzen wir gezielte manuelle Prüfungen: Das klären wir gemeinsam im Angebot."),
            ("Was brauchen Sie von mir?", "Die Adresse des Systems, die unterschriebene Beauftragung und einen technischen Ansprechpartner. Für Tests mit Login benötigen wir Testnutzer, für eine Code-Prüfung Lesezugriff auf das Repository."),
        ],
    },
    FaqGroup {
        title: "Rechtliches und Sicherheit",
        items: &[
            ("Ist es legal, eine Website anzugreifen?", "Ja, mit der Erlaubnis des Inhabers. Deshalb beginnt jeder Test erst nach Unterzeichnung der Beauftragung, die festlegt, was wir wann und in welchen Grenzen testen dürfen, und nachdem wir geprüft haben, dass die Domain Ihnen gehört. Ohne Erlaubnis arbeiten wir nicht."),
            ("Kann ich eine Website testen lassen, die mir nicht gehört?", "Nur wenn der Inhaber Sie schriftlich ermächtigt, zum Beispiel wenn Sie die betreuende Agentur sind. In diesem Fall unterschreibt auch der Inhaber die Beauftragung."),
            ("Kann der Test meine Website blockieren oder beschädigen?", "Die Tests sind nicht destruktiv: Wir löschen keine Daten und führen keine Überlastungsangriffe durch. Wir arbeiten in den von Ihnen gewählten Zeitfenstern und können besonders sensible Bereiche ausschließen. Bei kritischen Systemen empfehlen wir, eine identische Testumgebung zu prüfen."),
            ("Was passiert mit den Informationen über Schwachstellen?", "Sie sind vertraulich: Wir teilen sie nur mit den von Ihnen benannten Ansprechpartnern, verschlüsselt und mit Geheimhaltungsvereinbarung. Die Daten bleiben auf Servern in der EU und werden nach Ablauf der vereinbarten Frist gelöscht."),
        ],
    },
    FaqGroup {
        title: "Dauer und Kosten",
        items: &[
            ("Wie lange dauert es?", "Das hängt vom Umfang ab. Ein Check-up ist meist wenige Tage nach der Unterzeichnung abgeschlossen; ein vollständiger Test einer Web-App dauert länger. Die genaue Dauer steht im Angebot."),
            ("Was kostet es?", "Der Check-up beginnt bei 490 €, der Vollständige Pentest bei 1.490 €, der Kontinuierliche Schutz bei 390 € pro Monat, jeweils zzgl. MwSt. Das endgültige Angebot hängt vom Umfang ab und wir bestätigen es schriftlich vor Beginn."),
            ("Wie oft sollte der Test wiederholt werden?", "Mindestens einmal im Jahr und nach jeder wichtigen Änderung, etwa einem neuen Checkout, einem geschützten Bereich oder einer Integration. Mit dem Kontinuierlichen Schutz folgen die Tests Ihren Releases."),
            ("Wie schnell antworten Sie?", "Innerhalb von 24–48 Arbeitsstunden nach Ihrer Anfrage, mit einem Vorschlag für Umfang und Angebot."),
        ],
    },
];

const TARGET_TYPES: &[(&str, &str)] = &[
    ("sito", "Unternehmenswebsite"),
    ("ecommerce", "Onlineshop"),
    ("webapp", "Web-App oder SaaS-Plattform"),
    ("api", "API"),
    ("agenzia", "Websites der Kunden einer Agentur"),
    ("altro", "Mehrere Systeme oder Sonstiges"),
];

const SERVICES: &[(&str, &str)] = &[
    ("da-definire", "Weiß ich noch nicht"),
    ("checkup", "Check-up"),
    ("completo", "Vollständiger Pentest"),
    ("continuo", "Kontinuierlicher Schutz"),
    ("enterprise", "Enterprise"),
];

const CO: Company = Company {
    country: "Rumänien",
    emails: &[
        Contact { label: "Anfragen und Support", value: "hello@core829.net", href: "mailto:hello@core829.net", note: "Fragen zur Leistung und für aktive Kunden" },
        Contact { label: "Angebote", value: "sales@core829.net", href: "mailto:sales@core829.net", note: "Umfang, Dauer und Angebote" },
        Contact { label: "Agenturen und Partner", value: "partnerships@core829.net", href: "mailto:partnerships@core829.net", note: "Partner- und Wiederverkaufsprogramm" },
        Contact { label: "Verwaltung", value: "office@core829.net", href: "mailto:office@core829.net", note: "Verträge, Rechnungen und Dokumente" },
    ],
    phones: &[
        Contact { label: "Italien", value: "+39 375 946 8881", href: "tel:+393759468881", note: "" },
        Contact { label: "Rumänien", value: "+40 766 668 482", href: "tel:+40766668482", note: "" },
    ],
    booking_url: "https://bookings.core829.net/book/intro-call?lang=de&service=cybersecurity",
    people: &[
        Person { name: "Stefan Serban", initials: "SS", role: "Gründer" },
        Person { name: "Vasile Serban", initials: "VS", role: "Mitgründer" },
    ],
    ..CORE829
};

pub const DE: Lang = Lang {
    code: "de",
    prefix: "/de",
    label: "Deutsch",
    og_locale: "de_DE",
    nav: NAV,
    plans: PLANS,
    faq: FAQ,
    target_types: TARGET_TYPES,
    services: SERVICES,
    co: &CO,
};
