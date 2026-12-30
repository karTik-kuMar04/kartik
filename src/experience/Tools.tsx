import { useState } from "react";
import { layers, matches, search, terms } from "../data/content";
import { Arrow, Draft, Ticks } from "./Icons";
import s from "./Tools.module.css";

type Props = {
    step: number;
    select: (index: number) => void;
    found: () => void;
    edition: () => void;
    active: boolean;
    reduced: boolean;
    back: () => void;
    index: () => void;
    narrate: boolean;
};

export function Tools({ step, select, found, edition, active, reduced, back, index, narrate }: Props) {
    const [detail, setDetail] = useState(false);
    const [term, setTerm] = useState<typeof terms[number]>(terms[0]);
    const results = matches(term);
    const station = step === 3 ? 0 : step;
    const tool = search[step];
    const hiddenPin = term === "pin" && step === 3;
    function go(next: number) {
        if (term === "pin" && next === 3) found();
        setDetail(false);
        select(next);
    }
    return (
        <section className={s.tools} data-motion="unit axis-x axis-y dial-scale station plan trace copy-in" aria-labelledby="tools-title" inert={!active && !reduced}
            data-found={hiddenPin} data-station={station} data-step={step}>
            {reduced && <header>
                <button onClick={index}><Ticks/>03 / Tools</button>
                <button onClick={index}>Index +</button>
            </header>}
            <div className={s.drawing} aria-hidden>
                <Draft/>
            </div>
            <div className={s.notes}>
                <h2 id="tools-title" tabIndex={-1}>Trace a <i>search.</i></h2>
                <div aria-live="polite" aria-atomic="true">
                    <div className={s.legend}>
                        <span>0{step+1} / 04</span>
                        <span>{tool.step}  /  {detail ? tool.partner : tool.title}</span>
                    </div>
                    <p>{detail ? tool.detail : hiddenPin ? "No tools match “pin”. You found the guide instead. See the new orbit on your print." : tool.copy}</p>
                </div>
                <div className={s.sample}>
                    <label>Find
                        <select aria-label="Search term" value={term} onChange={event => {
                            setTerm(terms[event.target.selectedIndex]);
                            go(0);
                        }}>
                            {terms.map(word => <option key={word}>{word}</option>)}
                        </select>
                    </label>
                    {hiddenPin ? <button className={s.discovery} aria-haspopup="dialog" onClick={edition}>
                        Pin found <Arrow diagonal/>
                    </button> : <output aria-label="Search example">{step === 3 ? results.join(", ") || "No matches" :
                        step === 2 ? results.length + (results.length === 1 ? " match" : " matches") :
                        step === 1 ? "query = “" + term + "”" : "Local example"}</output>}
                </div>
                <button className={s.detail} aria-pressed={detail} onClick={() => setDetail(!detail)}>
                    <span aria-hidden>{detail ? "−" : "+"}</span>
                    {detail ? "Back to " + tool.title : (step === 2 ? "Compare " : "With ") + tool.partner}
                </button>
                <div className={s.actions}>
                    <button onClick={() => go((step+1)%search.length)}>{tool.next}<Arrow/></button>
                    <button onClick={back}>Anatomy <Arrow back/></button>
                </div>
            </div>
            <div className={s.labels} role="group" aria-label="Choose a search layer">
                <div className={s.route} aria-hidden><div/></div>
                {layers.map(({ stack, title }, i) => (
                    <button key={title} onClick={() => go(i)} aria-pressed={station === i} data-tool={i}>
                        <span className={s.layer}><small>0{i+1} / </small>{title}</span>
                        <span className={s.stack}>
                            {stack.map(name => <span key={name}>{name}</span>)}
                        </span>
                    </button>
                ))}
            </div>
            {reduced && narrate && <p className={s.pinNote}><i>Pin</i> / “{tool.note}”</p>}
        </section>
    );
}
