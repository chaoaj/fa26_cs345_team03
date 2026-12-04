import numpy as np
import wave
from pathlib import Path

SAMPLE_RATE = 44100
BPM = 60
BEAT = 60 / BPM
DURATION = 96
TOTAL_SAMPLES = SAMPLE_RATE * DURATION

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "dev/assets/music/deck-builder.wav"

music = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)


def frequency(note):
    return 440 * 2 ** ((note - 69) / 12)


def instrument(note, duration, kind):
    t = np.arange(int(SAMPLE_RATE * duration)) / SAMPLE_RATE
    phase = 2 * np.pi * frequency(note) * t

    if kind == "piano":
        sound = (
            np.sin(phase)
            + 0.35 * np.sin(2 * phase) * np.exp(-1.5 * t)
            + 0.15 * np.sin(3 * phase) * np.exp(-2.5 * t)
            + 0.05 * np.sin(4 * phase) * np.exp(-4 * t)
        )
        envelope = np.exp(-1.2 * t)

    elif kind == "harp":
        sound = (
            np.sin(phase)
            + 0.25 * np.sin(2 * phase)
            + 0.08 * np.sin(3 * phase)
        )
        envelope = np.exp(-2.0 * t)

    elif kind == "flute":
        vibrato = 0.10 * np.sin(2 * np.pi * 4.5 * t)
        sound = (
            np.sin(phase + vibrato)
            + 0.08 * np.sin(2 * phase)
        )
        envelope = np.minimum(t / 0.2, 1)

    elif kind == "strings":
        sound = (
            np.sin(phase)
            + 0.20 * np.sin(2 * phase)
            + 0.08 * np.sin(3 * phase)
        )
        envelope = np.minimum(t / 1.0, 1)

    elif kind == "bell":
        sound = (
            np.sin(phase)
            + 0.25 * np.sin(2.76 * phase)
            + 0.08 * np.sin(5.4 * phase)
        )
        envelope = np.exp(-1.8 * t)

    else:
        raise ValueError("Unknown instrument")

    attack = np.minimum(t / 0.04, 1)
    release = np.clip((duration - t) / 0.3, 0, 1)

    return sound * envelope * attack * release


def play(note, start, duration, kind, volume, pan=0):
    sound = instrument(note, duration, kind) * volume

    indices = (
        int(start * SAMPLE_RATE) + np.arange(len(sound))
    ) % TOTAL_SAMPLES

    left = np.sqrt((1 - pan) / 2)
    right = np.sqrt((1 + pan) / 2)

    music[indices, 0] += sound * left
    music[indices, 1] += sound * right


# Gentle major-key harmony.
chords = [
    [48, 55, 60, 64, 71],  # C major 7
    [45, 52, 57, 60, 64],  # A minor 7
    [41, 48, 53, 57, 64],  # F major 7
    [43, 50, 55, 59, 62],  # G major
    [48, 55, 60, 64, 67],  # C major
    [50, 57, 62, 65, 69],  # D minor
    [41, 48, 53, 57, 64],  # F major 7
    [43, 50, 55, 60, 62],  # G suspended 4
]

# Original melody with echoes of the main theme.
melody = [
    [72, None, 76, 74],
    [69, 72, None, 76],
    [77, None, 76, 72],
    [71, None, 74, None],
    [72, 76, 79, None],
    [77, 74, None, 69],
    [72, None, 69, 65],
    [67, None, 74, None],
]

# Three variations of eight measures.
for bar in range(24):
    start = bar * 4 * BEAT
    section = bar % 8
    variation = bar // 8

    chord = chords[section]

    # Layer 1: soft sustained strings.
    for note in chord:
        play(note, start, 4.5,
             "strings", 0.022)

    # Layer 2: gentle piano accompaniment.
    piano_pattern = [0, 2, 3, 4]

    for step, index in enumerate(piano_pattern):
        play(chord[index],
             start + step * BEAT,
             2.8, "piano", 0.095, -0.15)

    # Layer 3: delicate harp.
    harp_pattern = [2, 3, 4, 3]

    for step, index in enumerate(harp_pattern):
        play(chord[index] + 12,
             start + (step + 0.5) * BEAT,
             1.8, "harp", 0.035, -0.45)

    # Layer 4: primary piano melody.
    for step, note in enumerate(melody[section]):
        if note is not None:
            play(note, start + step * BEAT,
                 2.4, "piano", 0.11, 0.15)

    # Layer 5: occasional flute response.
    if variation == 1 or bar % 4 == 2:
        play(chord[3] + 12,
             start + 1.5 * BEAT,
             2.0, "flute", 0.045, 0.35)

    # Layer 6: sparse magical chimes.
    if bar % 4 == 0:
        play(chord[4] + 12,
             start + 2.5 * BEAT,
             3.0, "bell", 0.025, 0.5)


# Spacious stereo ambience.
dry = music.copy()

for delay, strength in [
    (0.20, 0.16),
    (0.40, 0.10),
    (0.65, 0.05),
    (0.90, 0.025)
]:
    offset = int(delay * SAMPLE_RATE)
    music += np.roll(
        dry[:, ::-1], offset, axis=0
    ) * strength


# Prevent clipping.
peak = np.max(np.abs(music))

if peak > 0:
    music = music / peak * 0.75

audio = (music * 32767).astype("<i2")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with wave.open(str(OUTPUT), "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(SAMPLE_RATE)
    file.writeframes(audio.tobytes())

print("A Moment of Respite successfully generated!")
print(f"File: {OUTPUT}")
print(f"Duration: {DURATION} seconds")
print(f"Tempo: {BPM} BPM")
