import { contacts } from "../data/content";
import { Arrow, Replay, Ticks } from "./Icons";
import type { Print } from "./registration";
import s from "./Contact.module.css";

type Props = {
    active: boolean;
    night: boolean;
    edition: () => void;
    reduced: boolean;
    print: Print;
    index: () => void;
    replay: () => void;
    beginning: () => void;
    back: () => void;
};

export function Addresses() {
    return (
        <address className={s.addresses}>
            <ul>
                {contacts.map(({ title, href }) => (
                    <li key={title}>
                        <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">{title}</a>
                    </li>
                ))}
            </ul>
        </address>
    );
}

export function Contact({ active, edition, night, reduced, print, index, replay, beginning, back }: Props) {
    const hidden = !active && !reduced;
    return (
        <section data-contact="" className={s.contact} data-motion="stock write relief sign period" inert={hidden} aria-hidden={hidden} aria-labelledby="contact-title">
            {reduced && <header>
                <button onClick={index}><Ticks/>06 / Contact</button>
                <button onClick={index}>Index +</button>
            </header>}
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
                    <button onClick={replay}><Replay/><span>Replay experience</span></button>
                    <button onClick={beginning}>Return to beginning</button>
                </div>
            </div>
            {reduced && <footer>
                <button onClick={back}><Arrow back/> Play</button>
                <span>K, in Parts  /  06</span>
            </footer>}
        </section>
    );
}
