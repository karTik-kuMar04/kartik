import { Key } from "./Key";
import { contacts } from "../data/content";
import { Arrow } from "./Icons";
import type { Print } from "./registration";
import s from "./Contact.module.css";

type Props = {
    active: boolean;
    night: boolean;
    edition: () => void;
    reduced: boolean;
    print: Print;
    beginning: () => void;
};

export function Addresses() {
    return (
        <address className={s.addresses}>
            <ul>
                {contacts.map(({ title, href }) => (
                    <li key={title}>
                        <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">
                            {title}{href.startsWith("https:") && <Arrow diagonal/>}{href.endsWith(".pdf") && " (PDF)"}
                        </a>
                    </li>
                ))}
            </ul>
        </address>
    );
}

export function Contact({ active, edition, night, reduced, print, beginning }: Props) {
    const hidden = !active && !reduced;
    return (
        <section data-contact="" className={s.contact} data-motion="stock write relief sign period" inert={hidden} aria-hidden={hidden} aria-labelledby="contact-title">
            <div className={s.mark} data-night={night}>
                <div className={s.relief} style={{ rotate: print.lastOffset*.32+"deg" }}/>
                <button className={s.period} aria-label="Open your print" aria-haspopup="dialog" onClick={edition}>
                    <span aria-hidden>+</span>
                </button>
            </div>
            <div className={s.copy}>
                <p className={s.kicker}>Kartik Kumar  /  Full Stack Developer</p>
                <h2 id="contact-title" tabIndex={-1}>Write to <i>Kartik.</i></h2>
                <Addresses/>
                <div className={s.actions}>
                    <Key onClick={beginning}><Arrow back/> Back to cover</Key>
                </div>
            </div>
        </section>
    );
}
