export enum TimePhase {
    Daybreak,
    Day,
    Evening,
    Night
}

export function getTimePhase(h: number): TimePhase {
    if (h >= 6 && h < 11) {
        return TimePhase.Daybreak;
    } else if (h >= 11 && h < 17) {
        return TimePhase.Day;
    } else if (h >= 17 && h < 21) {
        return TimePhase.Evening;
    } else {
        return TimePhase.Night;
    }
}