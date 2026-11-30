//! ENGLISH: data shown by the pages (menu, price list, FAQ, form options, contacts).

use super::{Lang, NavItem};
use crate::{
    catalog::{FaqGroup, Plan},
    company::{CORE829, Company, Contact, Person},
};

const NAV: &[NavItem] = &[
    NavItem { href: "/en/servizi", label: "Services" },
    NavItem { href: "/en/metodo", label: "Method" },
    NavItem { href: "/en/vulnerabilita", label: "Vulnerabilities" },
    NavItem { href: "/en/report", label: "Report" },
    NavItem { href: "/en/prezzi", label: "Pricing" },
    NavItem { href: "/en/chi-siamo", label: "About us" },
];

const PLANS: &[Plan] = &[
    Plan {
        id: "checkup",
        name: "Check-up",
        price: "490",
        unit: "one-off",
        audience: "Company websites and small online stores",
        features: &[
            "1 website or web app",
            "External testing (black-box)",
            "OWASP Top 10 and configuration",
            "Proof of exploitation for every vulnerability",
            "Report in English or Italian, with fixes",
        ],
        featured: false,
    },
    Plan {
        id: "completo",
        name: "Full pentest",
        price: "1,490",
        unit: "one-off",
        audience: "Online stores, web apps and SaaS platforms",
        features: &[
            "Web app and its APIs",
            "Testing with authenticated users",
            "Access control and business logic",
            "Review by the CORE829 team",
            "Technical report and management summary",
            "Free retest after the fixes",
        ],
        featured: true,
    },
    Plan {
        id: "continuo",
        name: "Continuous protection",
        price: "390",
        unit: "/month",
        audience: "Teams that release often",
        features: &[
            "Testing on every major release",
            "GitHub or GitLab integration",
            "New vulnerabilities reported immediately",
            "Monthly risk summary",
            "Dedicated CORE829 contact",
        ],
        featured: false,
    },
];

const FAQ: &[FaqGroup] = &[
    FaqGroup {
        title: "The service",
        items: &[
            ("What is a penetration test?", "It is a simulated, authorised attack on your website or application. It uncovers vulnerabilities before a real attacker finds them, with proof of how they can be exploited and guidance on how to fix them."),
            ("How is it different from an automated scanner?", "A scanner flags what might be a problem, with many false alarms. Our agents actually try to exploit every flaw and only report it if they succeed, with the proof. They also reason about how your site works, for example how the cart, roles and permissions behave."),
            ("Does it replace a manual penetration test?", "For most websites, online stores and web apps it offers broad coverage in far less time and at a much lower cost. Every result is reviewed by the CORE829 team. For very high-risk systems we can add targeted manual testing: we assess this together in the quote."),
            ("What do you need from me?", "The address of the system, the signed authorisation and a technical contact. For tests with login we need test users. For a code review, read-only access to the repository."),
        ],
    },
    FaqGroup {
        title: "Legality and safety",
        items: &[
            ("Is it legal to attack a website?", "Yes, with the owner's authorisation. That is why every test starts only after the engagement letter is signed, setting out what we may test, when and within which limits, and after we have verified that the domain is yours. Without authorisation we do not work."),
            ("Can I have a website tested that is not mine?", "Only if the owner authorises you in writing, for example if you are the agency that manages it. In that case the owner also signs the engagement letter."),
            ("Can the test block or damage my website?", "Our tests are non-destructive: we do not delete data and we do not run flooding attacks. We work in the time windows you choose and can exclude the most sensitive parts. For critical systems we recommend testing a staging environment identical to production."),
            ("What happens to the information about vulnerabilities?", "It is confidential: we share it only with the contacts you name, with encrypted delivery and a non-disclosure agreement. Data stays on servers in the EU and is deleted at the end of the agreed period."),
        ],
    },
    FaqGroup {
        title: "Timing and costs",
        items: &[
            ("How long does it take?", "It depends on the scope. A check-up is usually completed within a few days of signing; a full test on a web app takes longer. The exact timing is stated in the quote."),
            ("How much does it cost?", "The Check-up starts at €490, the Full pentest at €1,490 and Continuous protection at €390 per month, excluding VAT. The final quote depends on the scope and we confirm it in writing before we start."),
            ("How often should the test be repeated?", "At least once a year and after every major change, such as a new checkout, a private area or an integration. With Continuous protection, testing follows your releases."),
            ("How quickly do you reply?", "Within 24–48 business hours of your request, with a proposed scope and quote."),
        ],
    },
];

const TARGET_TYPES: &[(&str, &str)] = &[
    ("sito", "Company website"),
    ("ecommerce", "Online store"),
    ("webapp", "Web app or SaaS platform"),
    ("api", "API"),
    ("agenzia", "An agency's client websites"),
    ("altro", "Several systems or other"),
];

const SERVICES: &[(&str, &str)] = &[
    ("da-definire", "I don't know yet"),
    ("checkup", "Check-up"),
    ("completo", "Full pentest"),
    ("continuo", "Continuous protection"),
    ("enterprise", "Enterprise"),
];

const CO: Company = Company {
    country: "Romania",
    emails: &[
        Contact { label: "Requests and support", value: "hello@core829.net", href: "mailto:hello@core829.net", note: "Questions about the service and active clients" },
        Contact { label: "Quotes", value: "sales@core829.net", href: "mailto:sales@core829.net", note: "Scope, timing and offers" },
        Contact { label: "Agencies and partners", value: "partnerships@core829.net", href: "mailto:partnerships@core829.net", note: "Partner and reseller programme" },
        Contact { label: "Administration", value: "office@core829.net", href: "mailto:office@core829.net", note: "Contracts, invoices and documents" },
    ],
    phones: &[
        Contact { label: "Italy", value: "+39 375 946 8881", href: "tel:+393759468881", note: "" },
        Contact { label: "Romania", value: "+40 766 668 482", href: "tel:+40766668482", note: "" },
    ],
    booking_url: "https://bookings.core829.net/book/intro-call?lang=en&service=cybersecurity",
    people: &[
        Person { name: "Stefan Serban", initials: "SS", role: "Founder" },
        Person { name: "Vasile Serban", initials: "VS", role: "Co-founder" },
    ],
    ..CORE829
};

pub const EN: Lang = Lang {
    code: "en",
    prefix: "/en",
    label: "English",
    og_locale: "en_GB",
    nav: NAV,
    plans: PLANS,
    faq: FAQ,
    target_types: TARGET_TYPES,
    services: SERVICES,
    co: &CO,
};
