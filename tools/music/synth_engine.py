"""
WHIMSY & WOE
Original Soundtrack Synthesis Engine

All audio is generated mathematically.
No external recordings, samples, or melodies are imported.
"""

import wave
from pathlib import Path
import numpy as np

SAMPLE_RATE = 44100
TAU = 2 * np.pi


def frequency(note):
    return 440.0 * 2 ** ((note - 69) / 12)


def envelope(t, duration, attack=0.03, release=0.15):
    rise = np.clip(t / attack, 0, 1)
    fall = np.clip((duration - t) / release, 0, 1)
    return rise * fall


def synthesize(note, duration, instrument):
    t = np.arange(int(duration * SAMPLE_RATE)) / SAMPLE_RATE
    f = frequency(note)
    phase = TAU * f * t

    if instrument == "bell":
        modulation = 1.8 * np.exp(-2.8 * t)
        signal = (
            np.sin(phase + modulation * np.sin(2.01 * phase))
            + 0.22 * np.sin(3.73 * phase) * np.exp(-4 * t)
        )
        signal *= np.exp(-1.8 * t)
        signal *= envelope(t, duration, 0.008, 0.12)

    elif instrument == "strings":
        vibrato = 0.18 * np.sin(TAU * 4.7 * t)
        signal = sum(
            np.sin(h * (phase + vibrato)) / h ** 1.4
            for h in range(1, 7)
        )
        signal *= envelope(t, duration, 0.18, 0.35)

    elif instrument == "pad":
        signal = (
            np.sin(phase)
            + 0.45 * np.sin(phase * 1.003)
            + 0.45 * np.sin(phase * 0.997)
            + 0.18 * np.sin(2 * phase)
        )
        signal *= envelope(t, duration, 0.65, 0.65)

    elif instrument == "flute":
        vibrato = 0.12 * np.sin(TAU * 5.2 * t)
        signal = (
            np.sin(phase + vibrato)
            + 0.15 * np.sin(2 * phase)
            + 0.06 * np.sin(3 * phase)
        )
        signal *= envelope(t, duration, 0.08, 0.18)

    elif instrument == "brass":
        signal = sum(
            np.sin(h * phase) / h ** 1.1
            for h in range(1, 9)
        )
        signal *= envelope(t, duration, 0.09, 0.2)

    elif instrument == "bass":
        signal = (
            np.sin(phase)
            + 0.25 * np.sin(2 * phase)
            + 0.08 * np.sin(3 * phase)
        )
        signal *= envelope(t, duration, 0.04, 0.18)

    elif instrument == "drum":
        drum_phase = TAU * (
            42 * t + 9 * (1 - np.exp(-12 * t))
        )
        signal = (
            np.sin(drum_phase)
            + 0.2 * np.sin(2.1 * drum_phase)
        )
        signal *= np.exp(-7 * t)
        signal *= envelope(t, duration, 0.005, 0.08)

    elif instrument == "metal":
        signal = (
            np.sin(phase)
            + 0.5 * np.sin(phase * 2.76)
            + 0.25 * np.sin(phase * 4.13)
        )
        signal *= np.exp(-9 * t)
        signal *= envelope(t, duration, 0.003, 0.06)

    else:
        raise ValueError(f"Unknown instrument: {instrument}")

    peak = np.max(np.abs(signal))

    if peak > 0:
        signal = signal / peak

    return signal.astype(np.float32)


class Composition:
    """Stereo composition with circular mixing for looping."""

    def __init__(self, duration):
        self.duration = duration
        self.samples = int(duration * SAMPLE_RATE)
        self.audio = np.zeros(
            (self.samples, 2),
            dtype=np.float32
        )

    def add(self, start, note, duration,
            instrument, volume=0.2, pan=0.0):

        signal = synthesize(note, duration, instrument)

        indices = (
            np.arange(len(signal))
            + int(start * SAMPLE_RATE)
        ) % self.samples

        pan = np.clip(pan, -1, 1)

        left = np.sqrt((1 - pan) / 2)
        right = np.sqrt((1 + pan) / 2)

        np.add.at(
            self.audio[:, 0],
            indices,
            signal * volume * left
        )

        np.add.at(
            self.audio[:, 1],
            indices,
            signal * volume * right
        )

    def ambience(self):
        dry = self.audio.copy()

        reflections = [
            (0.071, 0.13),
            (0.113, 0.10),
            (0.173, 0.08),
            (0.239, 0.06),
            (0.347, 0.04),
        ]

        for delay, gain in reflections:
            shift = int(delay * SAMPLE_RATE)

            self.audio += (
                np.roll(dry[:, ::-1], shift, axis=0)
                * gain
            )

    def export(self, filename):
        peak = np.max(np.abs(self.audio))

        if peak > 0:
            self.audio *= 0.88 / peak

        pcm = (self.audio * 32767).astype("<i2")

        path = Path(filename)
        path.parent.mkdir(parents=True, exist_ok=True)

        with wave.open(str(path), "wb") as output:
            output.setnchannels(2)
            output.setsampwidth(2)
            output.setframerate(SAMPLE_RATE)
            output.writeframes(pcm.tobytes())

        print(f"Created: {path}")
        print(f"Duration: {self.duration:.2f} seconds")
        print(f"Sample rate: {SAMPLE_RATE} Hz")
        print("Channels: Stereo")
