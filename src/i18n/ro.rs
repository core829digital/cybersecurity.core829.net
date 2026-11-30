//! ROMÂNĂ: datele afișate de pagini (meniu, listă de prețuri, întrebări frecvente, opțiuni formular, contacte).

use super::{Lang, NavItem};
use crate::{
    catalog::{FaqGroup, Plan},
    company::{CORE829, Company, Contact, Person},
};

const NAV: &[NavItem] = &[
    NavItem { href: "/ro/servizi", label: "Servicii" },
    NavItem { href: "/ro/metodo", label: "Metodă" },
    NavItem { href: "/ro/vulnerabilita", label: "Vulnerabilități" },
    NavItem { href: "/ro/report", label: "Raport" },
    NavItem { href: "/ro/prezzi", label: "Prețuri" },
    NavItem { href: "/ro/chi-siamo", label: "Despre noi" },
];

const PLANS: &[Plan] = &[
    Plan {
        id: "checkup",
        name: "Check-up",
        price: "490",
        unit: "o singură dată",
        audience: "Site-uri de prezentare și magazine online mici",
        features: &[
            "1 site sau aplicație web",
            "Test din exterior (black-box)",
            "OWASP Top 10 și configurări",
            "Dovadă de exploatare pentru fiecare vulnerabilitate",
            "Raport în engleză sau italiană, cu corecturile",
        ],
        featured: false,
    },
    Plan {
        id: "completo",
        name: "Pentest complet",
        price: "1.490",
        unit: "o singură dată",
        audience: "Magazine online, aplicații web și platforme SaaS",
        features: &[
            "Aplicația web și API-urile ei",
            "Teste cu utilizatori autentificați",
            "Controlul accesului și logica de business",
            "Revizuire de către echipa CORE829",
            "Raport tehnic și sinteză pentru management",
            "Retest gratuit după corecturi",
        ],
        featured: true,
    },
    Plan {
        id: "continuo",
        name: "Protecție continuă",
        price: "390",
        unit: "/lună",
        audience: "Echipe care lansează des",
        features: &[
            "Teste la fiecare lansare importantă",
            "Integrare cu GitHub sau GitLab",
            "Vulnerabilități noi semnalate imediat",
            "Raport lunar al riscurilor",
            "Persoană de contact CORE829 dedicată",
        ],
        featured: false,
    },
];

const FAQ: &[FaqGroup] = &[
    FaqGroup {
        title: "Serviciul",
        items: &[
            ("Ce este un penetration test?", "Este un atac simulat și autorizat asupra site-ului sau aplicației tale. Scopul este să descoperi vulnerabilitățile înainte să le găsească un atacator real, cu dovada modului în care pot fi exploatate și cu indicații pentru corectare."),
            ("Care este diferența față de un scanner automat?", "Un scanner semnalează ce ar putea fi o problemă, cu multe alarme false. Agenții noștri încearcă efectiv să exploateze fiecare breșă și o raportează doar dacă reușesc, cu dovada. În plus, analizează logica site-ului tău, de exemplu cum funcționează coșul, rolurile și permisiunile."),
            ("Înlocuiește un penetration test manual?", "Pentru majoritatea site-urilor, magazinelor online și aplicațiilor web oferă o acoperire largă, în timp mult mai scurt și la costuri mult mai mici. Fiecare rezultat este revizuit de echipa CORE829. Pentru sisteme cu risc foarte ridicat putem adăuga verificări manuale țintite: evaluăm împreună în ofertă."),
            ("Ce aveți nevoie de la mine?", "Adresa sistemului, semnarea autorizării și o persoană de contact tehnică. Pentru testele cu login avem nevoie de utilizatori de test. Pentru revizuirea codului, acces doar în citire la repository."),
        ],
    },
    FaqGroup {
        title: "Legalitate și siguranță",
        items: &[
            ("Este legal să ataci un site?", "Da, dacă există autorizarea titularului. De aceea fiecare test pornește doar după semnarea contractului de mandat, care stabilește ce putem testa, când și în ce limite, și după ce am verificat că domeniul este al tău. Fără autorizare nu lucrăm."),
            ("Pot cere testarea unui site care nu este al meu?", "Doar dacă titularul te autorizează în scris, de exemplu dacă ești agenția care îl administrează. În acest caz contractul de mandat îl semnează și titularul."),
            ("Testul poate bloca sau deteriora site-ul?", "Testele sunt nedistructive: nu ștergem date și nu facem atacuri de saturare. Lucrăm în intervalele orare pe care le alegi tu și putem exclude părțile cele mai sensibile. Pentru sistemele critice recomandăm testarea unui mediu de test identic cu cel real."),
            ("Ce se întâmplă cu informațiile despre vulnerabilități?", "Sunt confidențiale: le transmitem doar persoanelor de contact indicate de tine, criptat și cu acord de confidențialitate. Datele rămân pe servere din UE și sunt șterse la finalul perioadei stabilite."),
        ],
    },
    FaqGroup {
        title: "Termene și costuri",
        items: &[
            ("Cât durează?", "Depinde de perimetru. Un check-up se încheie de obicei în câteva zile de la semnare; un test complet pe o aplicație web durează mai mult. Termenele exacte sunt indicate în ofertă."),
            ("Cât costă?", "Check-up-ul pornește de la 490 €, Pentestul complet de la 1.490 €, Protecția continuă de la 390 € pe lună, fără TVA. Oferta finală depinde de perimetru și ți-o confirmăm în scris înainte de a începe."),
            ("Cât de des ar trebui repetat testul?", "Cel puțin o dată pe an și după fiecare modificare importantă, cum ar fi un nou checkout, o zonă privată sau o integrare. Cu Protecția continuă, testele urmează lansările tale."),
            ("În cât timp îmi răspundeți?", "În 24–48 de ore lucrătoare de la cerere, cu o propunere de perimetru și ofertă."),
        ],
    },
];

const TARGET_TYPES: &[(&str, &str)] = &[
    ("sito", "Site de prezentare"),
    ("ecommerce", "Magazin online"),
    ("webapp", "Aplicație web sau platformă SaaS"),
    ("api", "API"),
    ("agenzia", "Site-urile clienților unei agenții"),
    ("altro", "Mai multe sisteme sau altceva"),
];

const SERVICES: &[(&str, &str)] = &[
    ("da-definire", "Încă nu știu"),
    ("checkup", "Check-up"),
    ("completo", "Pentest complet"),
    ("continuo", "Protecție continuă"),
    ("enterprise", "Enterprise"),
];

const CO: Company = Company {
    country: "România",
    emails: &[
        Contact { label: "Cereri și suport", value: "hello@core829.net", href: "mailto:hello@core829.net", note: "Întrebări despre serviciu și clienți activi" },
        Contact { label: "Oferte", value: "sales@core829.net", href: "mailto:sales@core829.net", note: "Perimetru, termene și oferte" },
        Contact { label: "Agenții și parteneri", value: "partnerships@core829.net", href: "mailto:partnerships@core829.net", note: "Program de parteneriat și revânzare" },
        Contact { label: "Administrație", value: "office@core829.net", href: "mailto:office@core829.net", note: "Contracte, facturi și documente" },
    ],
    phones: &[
        Contact { label: "Italia", value: "+39 375 946 8881", href: "tel:+393759468881", note: "" },
        Contact { label: "România", value: "+40 766 668 482", href: "tel:+40766668482", note: "" },
    ],
    booking_url: "https://bookings.core829.net/book/intro-call?lang=ro&service=cybersecurity",
    people: &[
        Person { name: "Stefan Serban", initials: "SS", role: "Fondator" },
        Person { name: "Vasile Serban", initials: "VS", role: "Co-fondator" },
    ],
    ..CORE829
};

pub const RO: Lang = Lang {
    code: "ro",
    prefix: "/ro",
    label: "Română",
    og_locale: "ro_RO",
    nav: NAV,
    plans: PLANS,
    faq: FAQ,
    target_types: TARGET_TYPES,
    services: SERVICES,
    co: &CO,
};
