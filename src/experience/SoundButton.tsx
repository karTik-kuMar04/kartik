import { useSyncExternalStore } from "react";
import { Speaker } from "./Icons";
import type { Sound } from "./sound";
import s from "./SoundButton.module.css";

const labels = {
    off: "Sound off", on: "Sound on", loading: "Loading", resume: "Resume sound", unavailable: "Retry sound"
};

export function SoundButton({ sound }: { sound: Sound }) {
    const mode = useSyncExternalStore(sound.subscribe,sound.snapshot,() => "off" as const);
    const label = labels[mode];
    const on = mode === "on";
    return (
        <button className={s.sound} data-sound={mode} aria-pressed={on}
            aria-label={mode === "loading" ? "Cancel sound loading" : label}
            title={mode === "unavailable" ? "Sound unavailable. Try again." : label}
            onClick={sound.toggle}>
            <Speaker on={on}/>
            <span aria-live="polite">{label}</span>
        </button>
    );
}
