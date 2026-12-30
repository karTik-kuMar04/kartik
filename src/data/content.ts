export const layers = [
    {
        title: "Interface", tool: "React",
        stack: ["React", "Next.js", "React Native"],
        description: "A click starts here. I’m interested in how an interface responds while the rest of the system catches up.",
        note: "The part you can touch."
    },
    {
        title: "Server", tool: "Node.js",
        stack: ["Node.js", "NestJS", "Spring Boot"],
        description: "I like tracing a request from the first click to the last database read.",
        note: "There’s a lot under one click."
    },
    {
        title: "Data", tool: "PostgreSQL",
        stack: ["PostgreSQL", "MongoDB"],
        description: "A query finds the records a request needs. I like working out how to make that search smaller.",
        note: "Now follow it back."
    }
] as const;

export const work = [
    {
        title: "ToxinFree AI",
        date: "January 2026",
        summary: "I wanted to make food labels easier to understand. ToxinFree AI turns a barcode scan into an ingredient-by-ingredient risk assessment, using Gemini to classify each ingredient into one of four risk categories.",
        approach: "I built a two-tier MongoDB cache to avoid repeated AI calls for products and ingredients the system has already analysed.",
        stack: ["Next.js", "TypeScript", "Node.js", "Express.js", "MongoDB", "Gemini API"],
        details: [
            "Product lookup through Open Food Facts and SerpAPI.",
            "Barcode-level and ingredient-level caching.",
            "Zod validation, rate limiting and security headers."
        ],
        demo: "https://toxin-free.vercel.app",
        github: null
    },
    {
        title: "InkVerse",
        date: "December 2025",
        summary: "I built InkVerse to explore the engineering behind an online bookstore, from persistent shopping carts to reliable checkout.",
        approach: "I used PostgreSQL transactions to prevent incomplete orders and implemented automatic token rotation to keep users signed in without interrupting their shopping experience.",
        stack: ["Next.js", "Express.js", "PostgreSQL", "Supabase", "Zustand", "JWT"],
        details: [
            "Normalized PostgreSQL database schema.",
            "Atomic order creation using database transactions.",
            "JWT access and refresh tokens with HTTP-only cookies.",
            "Automatic token refresh and rotation through Axios interceptors."
        ],
        demo: "https://inkverse-v2.vercel.app",
        github: "https://github.com/karTik-kuMar04/E-COMMERCE"
    },
    {
        title: "Ancient India",
        date: "June 2026",
        summary: "I built Ancient India to make Indian history more engaging through interactive storytelling. Across seven historical eras, GSAP animations and WebGL shaders bring each story to life.",
        approach: "To keep page loads fast, I used Next.js static site generation to pre-render all seven era pages at build time.",
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "WebGL"],
        details: [
            "Seven historical eras with dedicated pages.",
            "Dynamic routing through Next.js.",
            "Static site generation (SSG) for pre-rendered content.",
            "GSAP animations and WebGL shaders for immersive storytelling."
        ],
        demo: "https://ancient-india-gamma.vercel.app",
        github: "https://github.com/karTik-kuMar04/Project"
    }
] as const;

export const contacts = [
    { title: "Email", href: "mailto:kartik.profs@gmail.com" },
    { title: "GitHub", href: "https://github.com/karTik-kuMar04" },
    { title: "LinkedIn", href: "https://www.linkedin.com/in/kartik-kumar-2264662a9/" },
    { title: "Résumé", href: "/Kartik_Resume.pdf" }
] as const;

// A local walkthrough. The example never sends a request.
export const search = [
    {
        title: "React", partner: "TypeScript", step: "Input", next: "Send to Node.js",
        copy: "Pick a term to search my toolkit. In this example, I’ll trace it from a React field to the database and back.",
        detail: "I’d use TypeScript to catch a missing name before a result gets to the screen.",
        note: "One word can match twice."
    },
    {
        title: "Node.js", partner: "Express.js", step: "Request", next: "Query PostgreSQL",
        copy: "In Node.js, I’d trim the text and stop empty searches before they reach the database.",
        detail: "Express.js routes the search to a handler that reads the text and builds the query.",
        note: "I’d check the input here."
    },
    {
        title: "PostgreSQL", partner: "MongoDB", step: "Lookup", next: "Return results",
        copy: "I’d ask PostgreSQL to find tool names that contain the term, ignoring case.",
        detail: "In MongoDB I’d match the name field in a collection of tool documents.",
        note: "Just the names will do."
    },
    {
        title: "React", partner: "TypeScript", step: "Results", next: "Search again",
        copy: "Back in React, I’d check that these results still belong to your latest search.",
        detail: "In TypeScript I’d give loading, matches and empty results separate states.",
        note: "Back where we started."
    }
] as const;

export const terms = ["java", "script", "sql", "js", "pin"] as const;
const toolkit = [
    "JavaScript", "TypeScript", ...layers.flatMap(layer => layer.stack), "Express.js",
    "C++", "Python", "Java", "Docker", "Git"
];
export function matches(term: typeof terms[number]) {
    return toolkit.filter(tool => tool.toLowerCase().includes(term));
}

export const impressions = [
    { title: "Outline", hint: "Inspect the three layers in Anatomy.", found: "Three layers traced." },
    { title: "Orbit", hint: "Search for “pin” in Tools and return the results.", found: "Pin found in Tools." },
    { title: "Overprint", hint: "Align both inks in Play without skipping.", found: "Both inks aligned by hand." }
] as const;
