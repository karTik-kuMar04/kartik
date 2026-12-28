import { layers } from "../data/content";
import { initialVisit, readVisit, type Visit } from "./journey";

const key = "k-in-parts.visit.v1";
export const motionQuery = "(prefers-reduced-motion: reduce)";

// One store per mounted experience. The in-memory copy works even when a
// browser blocks storage. Keep preferences separate from replay progress.
export function createVisit() {
    let current: Visit | undefined;
    const listeners = new Set<() => void>();
    return {
        snapshot() {
            if (!current) {
                try { current = readVisit(sessionStorage.getItem(key), layers.length); }
                catch { current = initialVisit; }
            }
            return current;
        },
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        update(next: Visit) {
            current = next;
            try { sessionStorage.setItem(key, JSON.stringify(next)); }
            catch { /* Storage is optional. */ }
            listeners.forEach(listener => listener());
        }
    };
}
