import type { Visit } from "./journey";

export function marks(visit: Visit) {
    return [visit.inspected.length === 3, visit.pinFound, visit.aligned] as const;
}

export function engravingStep(project: number, spacing: number) {
    return [4.09, 8.18, 3][project] + spacing * .14;
}
