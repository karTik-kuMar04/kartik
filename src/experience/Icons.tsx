import { silhouette } from "../die/pose";

import { engravingStep } from "./marks";

export function Arrow({ diagonal = false, back = false }: { diagonal?: boolean; back?: boolean }) {
    return diagonal ? (
        <svg aria-hidden width="13" height="13" viewBox="0 0 16 16" fill="none">
            <path d="M2 14 14 2M3 2h11v11" stroke="currentColor" strokeWidth="1.6"/>
        </svg>
    ) : (
        <svg aria-hidden width="40" height="24" viewBox="0 0 40 24" fill="none">
            <path d={back ? "M39 12H1L12 1M1 12l11 11" : "M1 12h38L28 1m11 11L28 23"} stroke="currentColor" strokeWidth="1.6"/>
        </svg>
    );
}

export function Ticks() {
    return (
        <svg aria-hidden width="96" height="28" viewBox="-6 -5 102 31" fill="none">
            {Array.from({ length: 13 }, (_, i) =>
                <path key={i} d={"M" + (i*7.5) + " 25v-" + (i%6 === 0 ? 14 : i%3 === 0 ? 10 : 6)}
                    stroke="currentColor" strokeWidth={i%6 === 0 ? 1.9 : 1.25}/>)}
            <g data-needle="">
                <path d="M0 3v22" stroke="currentColor" strokeWidth="2.5" />
                <circle r="4" fill="currentColor" />
                <circle r="1.4" fill="#fff4e4" />
            </g>
        </svg>
    );
}

export function Replay() {
    return (
        <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M3.5 10A8.8 8.8 0 1 1 4 16M3.5 3v7h7"/>
        </svg>
    );
}

// The chapter engravings follow the same outline as the live die.
const plate = silhouette.map(([x,y]) => [9*x,-9*y].join(",")).join(" ");

export function Engraving({ position }: { position: number }) {
    if (position === 5) return (
        <svg aria-hidden width="84" height="60" viewBox="0 0 84 60">
            <polygon points={plate} transform="translate(39 31) scale(1.12)" fill="#fff4e4"/>
            <polygon points={plate} transform="translate(38 29) scale(1.12)" fill="#d7bfa8" stroke="#755f49"/>
            <circle cx="66" cy="46" r="3.8" fill="var(--red)"/>
        </svg>
    );
    if (position === 4) return (
        <svg aria-hidden width="84" height="60" viewBox="0 0 84 60" stroke="currentColor" fill="none" strokeWidth="1.4">
            <g transform="translate(42 30) rotate(-5)">
                <rect x="-22" y="-26" width="44" height="52"/>
                <polygon points={plate} transform="translate(-4 -2) scale(.9)" fill="#168995" stroke="none"/>
                <polygon points={plate} transform="translate(0 2) scale(.9)" fill="var(--red)" opacity=".8" stroke="none"/>
                <path d="M-29 0h13m38 0h7M0-30v8M0 22v8"/>
            </g>
        </svg>
    );
    if (position === 3) return (
        <svg aria-hidden width="84" height="60" viewBox="0 0 84 60" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 33h70" stroke="var(--red)" strokeWidth="6"/>
            {[20,36,52].map(x => <path key={x} transform={"translate("+x+" 0)"} d="M0 14l10-9h10v42l-10 9H0zM0 14h10l10-9M10 14v42" fill="var(--sheet)"/>)}
        </svg>
    );
    if (position === 2) return (
        <svg aria-hidden width="84" height="60" viewBox="0 0 84 60" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="42" cy="30" r="26" strokeDasharray="2 2"/>
            <path d="M30 11v39M53 11v39M20 30h46" />
            {[16,30,44].map(y => <polygon key={y} points={plate} transform={"translate(42 "+y+") scale(1 .28) skewX(24)"}
                fill={y===30 ? "var(--red)" : "var(--sheet)"}/>)}
        </svg>
    );
    const spread = 3+position*15;
    return (
        <svg aria-hidden width="84" height="60" viewBox="0 0 84 60" fill="none" stroke="currentColor" strokeWidth="1.35">
            <g transform="translate(44 30) skewY(-7)">
                <path d={`M${-spread-9} 0h${-9-12*Math.sin(Math.PI*position)}`} strokeWidth="4" stroke="var(--red)"/>
                {position === 1 && <path d="M-25 -14h42M-25 0h45M-25 14h42" strokeWidth="1"/>}
                {[-1,0].map(i =>
                    <g key={i} transform={`translate(${spread*i} ${i*2.7})`}>
                        <path d="M-10 -18h6l2 2v34h-8z" fill={i === 0 ? "var(--red)" : "var(--sheet)"}/>
                        <path d="M-6 -18v36"/>
                    </g>)}
                <g transform={`translate(${spread} ${2.7}) scale(${.99-.34*position} 1)`}>
                    <polygon points={plate} fill="var(--sheet)"/>
                    <path d="M-9 -15h2m15 0h2M-9 15h2m17 0h2M-5 0h2" strokeWidth="2"/>
                </g>
            </g>
        </svg>
    );
}

export function Shadow() {
    return (
        <svg aria-hidden width="600" height="600" viewBox="-3 -3 6 6" data-shadow="">
            <polygon points={silhouette.map(([x,y]) => x + "," + -y).join(" ")} fill="#442813" stroke="#442813" strokeWidth=".14" strokeLinejoin="round"/>
        </svg>
    );
}

export function Leader() {
    return (
        <svg aria-hidden viewBox="0 0 94 56" fill="none">
            <path d="M0 1H39L92 54" stroke="currentColor" strokeWidth="1.4"/>
        </svg>
    );
}

export function Draft() {
    return (
        <svg viewBox="-400 -400 800 800" fill="none" stroke="currentColor" strokeWidth="1">
            <g opacity=".55">
                <circle r="350" strokeDasharray="6 5"/>
                <circle r="328" />
                <path d="M-400 0H400M0 -400V400M-290 -290L290 290M-290 290L290 -290" strokeDasharray="10 5 2 5"/>
                <circle r="325" pathLength="120" strokeWidth="6" strokeDasharray=".06 .94" strokeDashoffset=".03"/>
                <circle r="317.5" pathLength="24" strokeWidth="9" strokeDasharray=".012 .988" strokeDashoffset=".006"/>
            </g>
            <g opacity=".84">
                {[-1,1].map(x=>[-1,1].map(y=>
                    <path key={x+","+y} d="M-10 0H10M0 -10V10" transform={"translate("+x*280+" "+y*322+")"}/>))}
            </g>
        </svg>
    );
}

// Three original line studies for the paper proofs.
export function Impression({ index, spacing = 0 }: { index: number; spacing?: number }) {
    const step = engravingStep(index, spacing);
    return (
        <svg aria-hidden viewBox="-160 -160 320 320" fill="none" stroke="currentColor" strokeWidth="1.65">
            <path d="M-159-150h18m-9-9v18m300-18v18m-9-9h18m0 300h-18m9-9v18m-300 0v-18m-9 9h18"/>
            {Array.from({ length: 44 }, (_, i) => {
                if (index === 0) return <ellipse key={i} rx="66" ry="130" transform={"rotate("+i*step+") translate(0 13)"}/>;
                if (index === 1) return <path key={i} d="M20 0Q70-118 140 0Q77 74 20 0Z" transform={"rotate("+i*step+")"}/>;
                return <rect key={i} x="-100" y="-100" width="200" height="200"
                    transform={"rotate("+i*step+") scale("+(1-i*.019)+")"}/>;
            })}
        </svg>
    );
}

// The artwork uses the same contour and origin as the Three.js die.
const impression = silhouette.map(([x,y]) => [239+x*100,300-y*100].join(",")).join(" ");

export function PrintArtwork({ project, spacing }: { project: number; spacing: number }) {
    return (
        <svg aria-hidden viewBox="0 0 520 600" fill="none">
            <defs>
                <pattern id="screen" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
                    <circle cx="2" cy="2" r=".85" fill="#fff7e9"/>
                </pattern>
                <clipPath id="letter"><polygon points={impression}/></clipPath>
            </defs>
            <g id="print-inks">
            <g stroke="#2d2621" strokeWidth="1.3">
                {[36,484].map(x => [42,558].map(y => (
                    <g key={x+"-"+y} transform={"translate("+x+" "+y+")"}>
                        <circle r="8"/><path d="M-16 0H16M0-16V16"/>
                    </g>
                )))}
                <path d="M10 100H30M10 500H30M490 100H510M490 500H510M89 12V30M431 12V30M89 570V588M431 570V588"/>
            </g>
            <g data-ink="cyan" fill="#079bc2">
                <polygon points={impression}/>
                <path d="M254 64h12v2h-12zM259 59h2v12h-2zM254 534h12v2h-12zM259 529h2v12h-2z"/>
            </g>
            <g data-ink="red" fill="#fc381a" style={{ mixBlendMode: "multiply" }}>
                <polygon points={impression}/>
                <path d="M254 64h12v2h-12zM259 59h2v12h-2zM254 534h12v2h-12zM259 529h2v12h-2z"/>
            </g>
            <g clipPath="url(#letter)" data-ink="key">
                <polygon points={impression} fill="url(#screen)" opacity=".55"/>
                <g transform="translate(-40 0) scale(1.2)" color="#fff4df" opacity=".57">
                    <Impression index={project} spacing={spacing}/>
                </g>
            </g>
            <g fill="#28201c">
                <path d="M323 37h16v11h-16zM341 37h16v11h-16z" fill="#079bc2"/>
                <path d="M359 37h16v11h-16zM377 37h16v11h-16z" fill="#fc381a"/>
                <path d="M395 37h16v11h-16zM413 37h16v11h-16z"/>
            </g>
            </g>
        </svg>
    );
}

// Same vector paths as the play sheet, cropped by the optical glass.
export function Glass() {
    return (
        <svg aria-hidden viewBox="0 0 240 240" fill="none">
            <g stroke="currentColor" transform="translate(120 120)">
                <circle r="109" strokeWidth="9" strokeDasharray="1 7.56"/>
                <circle r="106" strokeWidth="15" strokeDasharray="2 39.62"/>
                <path d="M-10 0h20M0-10v20"/>
                <circle r="20" strokeWidth=".7"/>
            </g>
        </svg>
    );
}

// Self-contained line art for the visitor's print and its local SVG export.
export function PrintSheet({ project, spacing, marks, night }: {
    project: number; spacing: number; marks: readonly boolean[]; night: boolean;
}) {
    const stock = night ? "#191b2a" : "#f8edd8";
    const ink = night ? "#ffebc7" : "#221d1c";
    const red = night ? "#ff6941" : "#d22c12";
    const blue = night ? "#62d5ee" : "#007c9a";
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 624" role="img" aria-label="K, in Parts, a letterpress print of Kartik Kumar’s K">
            <rect width="520" height="624" fill={stock}/>
            <defs><clipPath id="cut"><polygon points={impression}/></clipPath></defs>
            <g fill={ink} fontFamily="monospace" fontSize="14" letterSpacing="1.5">
                <text x="30" y="42">KARTIK KUMAR</text>
                <text x="490" y="42" textAnchor="end">K, IN PARTS</text>
                <text x="30" y="592">DIE 0{project+1} / {engravingStep(project,spacing).toFixed(2)}°</text>
                <text x="490" y="592" textAnchor="end">{night ? "NIGHT" : "DAY"} EDITION</text>
            </g>
            <path d="M30 62H490M30 555H490" stroke={ink}/>
            {marks[1] && <g stroke={red} fill="none" transform="translate(260 300) rotate(-39)">
                {Array.from({ length: 11 }, (_, i) => <ellipse key={i} rx="276" ry={114+6*i}/>)}
            </g>}
            {marks[0] && [24,17,10].map(n =>
                <polygon key={n} points={impression} fill={stock} stroke={ink} transform={"translate("+(-n)+" "+n+")"}/>)}
            {marks[2] && <>
                <polygon points={impression} fill={blue} transform="translate(-10 -7)"/>
                <polygon points={impression} fill={red} transform="translate(10 8)"/>
            </>}
            <polygon points={impression} fill={ink}/>
            <g clipPath="url(#cut)">
                <g transform="translate(-40 0) scale(1.2)" color={stock}>
                    <Impression index={project} spacing={spacing}/>
                </g>
            </g>
            <circle cx="475" cy="493" r="16" fill={red}/>
            <circle cx="479" cy="489" r="4" fill={stock}/>
        </svg>
    );
}

// Native cursor hot spots avoid a delayed pointer on the moving die.
function cursor(path: string) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">' +
        '<circle cx="16" cy="16" r="13" fill="#231b16" stroke="#fff4e4"/>' +
        '<path d="'+path+'" fill="none" stroke="#fff4e4" stroke-width="1.6"/>' +
        '<circle cx="16" cy="16" r="3" fill="#ff5733"/></svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 16 16';
}
export const cursors = {
    "--inspect-cursor": cursor("M16 5v6m0 10v6M5 16h6m10 0h6"),
    "--pull-cursor": cursor("M11 12l-4 4 4 4m10-8 4 4-4 4")
};

export function Speaker({ on }: { on: boolean }) {
    return (
        <svg aria-hidden width="25" height="24" viewBox="0 0 26 24" fill="none"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9h4l6-5v16l-6-5H3Z"/>
            {on ? <path d="M17 8q3 4 0 8M20 4q7 8 0 16"/> : <path d="M18 9l6 6m0-6-6 6"/>}
        </svg>
    );
}
