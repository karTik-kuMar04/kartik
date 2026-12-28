export const axes = ["horizontal", "vertical"] as const;
export type Axis = typeof axes[number];
export const limit = 6;

const offsets = [[-4, 3], [3, -5], [-3, -4], [5, 4]] as const;
export function startPrint(round = 0) {
    const [horizontal, vertical] = offsets[round % offsets.length];
    return {
        round,
        horizontal: Number(horizontal),
        vertical: Number(vertical),
        skipped: false,
        lastOffset: 0
    };
}
export type Print = ReturnType<typeof startPrint>;
export type Adjustment =
    | { type: "move"; axis: Axis; value: number }
    | { type: "skip" } | { type: "restart" } | { type: "reset" };

export function registered(print: Print) {
    return print.horizontal === 0 && print.vertical === 0;
}

export function adjust(print: Print, action: Adjustment): Print {
    if (action.type === "reset") return startPrint();
    if (action.type === "restart") return startPrint(print.round + 1);
    if (action.type === "skip") return { ...print, horizontal: 0, vertical: 0, lastOffset: 0, skipped: true };
    if (print[action.axis] === 0) return print;
    const value = Math.max(-limit,Math.min(limit,Math.round(action.value)));
    return { ...print, [action.axis]: value, lastOffset: print[action.axis] };
}

export function guidance(print: Print) {
    if (registered(print)) return print.skipped ? "A clean proof." : "That’s a perfect fit.";
    if (!print.horizontal) return "Across is set. Now up or down.";
    if (!print.vertical) return "Height is set. Now left or right.";
    return "I’ll hold each ink at zero.";
}
