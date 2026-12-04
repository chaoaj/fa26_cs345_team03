import numpy as np
import wave
from pathlib import Path

# Audio configuration
SAMPLE_RATE = 44100
BPM = 80
BEAT = 60 / BPM
DURATION = 60
TOTAL_SAMPLES = SAMPLE_RATE * DURATION

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "dev/assets/music/main-menu.wav"

music = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)


def frequency(note):
    return 440 * 2 ** ((note - 69) / 12)


def instrument(note, duration, kind):
    t = np.arange(int(SAMPLE_RATE * duration)) / SAMPLE_RATE
    f = frequency(note)
    phase = 2 * np.pi * f * t

    if kind == "harp":
        sound = (
            np.sin(phase)
            + 0.35 * np.sin(2 * phase)
            + 0.15 * np.sin(3 * phase)
        )
        envelope = np.exp(-2.8 * t)

    elif kind == "flute":
        vibrato = 0.12 * np.sin(2 * np.pi * 5 * t)
        sound = (
            np.sin(phase + vibrato)
            + 0.12 * np.sin(2 * phase)
        )
        envelope = np.ones_like(t)

    elif kind == "strings":
        sound = (
            np.sin(phase)
            + 0.25 * np.sin(2 * phase)
            + 0.12 * np.sin(3 * phase)
            + 0.08 * np.sin(4 * phase)
        )
        envelope = np.minimum(t / 0.6, 1)

    elif kind == "bell":
        sound = (
            np.sin(phase)
            + 0.4 * np.sin(2.76 * phase)
            + 0.15 * np.sin(5.4 * phase)
        )
        envelope = np.exp(-2.2 * t)

    else:
        raise ValueError("Unknown instrument")

    # Smooth note boundaries to prevent clicking.
    attack = np.minimum(t / 0.03, 1)
    release = np.clip((duration - t) / 0.15, 0, 1)

    return sound * envelope * attack * release


def play(note, start, duration, kind, volume, pan=0):
    sound = instrument(note, duration, kind) * volume

    start_sample = int(start * SAMPLE_RATE)

    # Wrap notes across the loop boundary.
    indices = (
        start_sample + np.arange(len(sound))
    ) % TOTAL_SAMPLES

    left = np.sqrt((1 - pan) / 2)
    right = np.sqrt((1 + pan) / 2)

    music[indices, 0] += sound * left
    music[indices, 1] += sound * right


# Original harmonic progression.
chords = [
    [45, 52, 57, 60],  # A minor
    [41, 48, 53, 57],  # F major
    [48, 55, 60, 64],  # C major
    [43, 50, 55, 59],  # G major
    [45, 52, 57, 60],  # A minor
    [50, 57, 62, 65],  # D minor
    [41, 48, 53, 57],  # F major
    [40, 47, 56, 59],  # E major
]

# Original woodland melody.
melody = [
    [69, 72, 76, 74],
    [72, 69, 65, None],
    [67, 72, 76, 79],
    [74, 71, 67, None],
    [69, 72, 81, 76],
    [77, 74, 69, None],
    [72, 69, 65, 69],
    [71, 68, 64, None],
]

# Twenty measures, totaling exactly sixty seconds.
for bar in range(20):
    start = bar * 4 * BEAT

    # Resolve the final four measures back to A minor.
    section = bar % 8 if bar < 16 else [4, 5, 6, 7][bar - 16]

    chord = chords[section]

    # Layer 1: warm sustained strings.
    for note in chord:
        play(note, start, 4 * BEAT + 0.3,
             "strings", 0.045)

    # Layer 2: repeating harp arpeggios.
    pattern = [0, 1, 2, 3, 2, 1, 3, 2]

    for step, index in enumerate(pattern):
        play(chord[index] + 12,
             start + step * BEAT / 2,
             1.6, "harp", 0.13, -0.35)

    # Layer 3: flute melody.
    for step, note in enumerate(melody[section]):
        if note is not None:
            play(note, start + step * BEAT,
                 BEAT * 0.95, "flute", 0.12, 0.25)

    # Layer 4: occasional magical bells.
    if bar % 2 == 0:
        play(chord[3] + 24, start + 2.5 * BEAT,
             2.5, "bell", 0.06, 0.45)


# Add a subtle stereo echo.
dry = music.copy()

for delay, strength in [(0.18, 0.15), (0.36, 0.08)]:
    offset = int(delay * SAMPLE_RATE)
    music += np.roll(dry[:, ::-1], offset, axis=0) * strength


# Normalize volume to prevent clipping.
peak = np.max(np.abs(music))

if peak > 0:
    music = music / peak * 0.85

audio = (music * 32767).astype("<i2")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with wave.open(str(OUTPUT), "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(SAMPLE_RATE)
    file.writeframes(audio.tobytes())

print("Soundtrack successfully generated!")
print(f"File: {OUTPUT}")
print(f"Duration: {DURATION} seconds")
print(f"Tempo: {BPM} BPM")
