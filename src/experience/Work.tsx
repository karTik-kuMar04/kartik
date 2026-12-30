import { work } from "../data/content";
import { Arrow, Ticks } from "./Icons";
import s from "./Work.module.css";

type Props = {
    selected: number;
    select: (index: number) => void;
    active: boolean;
    reduced: boolean;
    index: () => void;
    back: () => void;
    play: () => void;
    inspect: () => void;
    narrate: boolean;
};

export function Work({ selected, select, active, reduced, index, back, play, inspect, narrate }: Props) {
    const title = work[selected].title;
    const split = title.lastIndexOf(" ") + 1;
    return (
        <section className={s.work} data-motion="proof rack-size rack-position" aria-labelledby="work-title" inert={!active && !reduced} data-project={selected}
            onKeyDown={event => {
                if (!(event.target instanceof Element && event.target.closest("[data-title], [data-die]"))) return;
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const next = (selected + (event.key === "ArrowRight" ? 1 : -1) + work.length) % work.length;
                select(next);
                event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-title]")[next].focus({ preventScroll: true });
            }}>
            {reduced && <header>
                <button onClick={index}><Ticks/>04 / Work</button>
                <button onClick={index}>Index +</button>
            </header>}
            <div className={s.intro}>
                <p className={s.label}>{work[selected].date}  /  0{selected+1} of 0{work.length}</p>
                <h2 id="work-title" tabIndex={-1} aria-live="polite" aria-atomic="true">
                    <span key={title}>{title.slice(0,split)}<i>{title.slice(split)}</i></span>
                </h2>
                <button className={s.inspect} aria-haspopup="dialog" onClick={inspect}><Arrow/><span>Open proof</span></button>
            </div>
            <div className={s.rack} role="group" aria-label="Slide or select a die">
                {work.map(({ title }, i) => (
                    <button key={title} data-die={i} aria-pressed={i === selected} aria-label={"Die 0" + (i+1) + ", " + title}
                        onClick={event => { if (event.detail === 0) select(i); }}>
                        <span>0{i+1}</span>
                    </button>
                ))}
            </div>
            <div className={s.list} role="group" aria-label="Project titles">
                {work.map(({ title }, i) => (
                    <button key={title} data-title={i} aria-pressed={selected === i} onClick={() => select(i)}>
                        <small>0{i+1}</small>{title}{selected === i && <Arrow/>}
                    </button>
                ))}
            </div>
            {reduced && <footer>
                <button onClick={back}><Arrow back/> Tools</button>
                {narrate && <p>Choose a title.</p>}
                <button onClick={play}>Play <Arrow/></button>
            </footer>}
        </section>
    );
}
