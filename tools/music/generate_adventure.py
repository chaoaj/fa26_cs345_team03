import numpy as np
import wave
from pathlib import Path

SAMPLE_RATE = 44100
BPM = 96
BEAT = 60 / BPM
DURATION = 90
TOTAL_SAMPLES = SAMPLE_RATE * DURATION

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "dev/assets/music/adventure.wav"

music = np.zeros((TOTAL_SAMPLES, 2), dtype=np.float32)

rng = np.random.default_rng(42)


def frequency(note):
    return 440 * 2 ** ((note - 69) / 12)


def instrument(note, duration, kind):
    t = np.arange(int(SAMPLE_RATE * duration)) / SAMPLE_RATE
    phase = 2 * np.pi * frequency(note) * t

    if kind == "harp":
        sound = (
            np.sin(phase)
            + 0.30 * np.sin(2 * phase)
            + 0.12 * np.sin(3 * phase)
        )
        envelope = np.exp(-2.5 * t)

    elif kind == "pluck":
        sound = (
            np.sin(phase)
            + 0.45 * np.sin(2 * phase)
            + 0.20 * np.sin(3 * phase)
            + 0.08 * np.sin(4 * phase)
        )
        envelope = np.exp(-4.0 * t)

    elif kind == "flute":
        vibrato = 0.16 * np.sin(2 * np.pi * 5 * t)
        sound = (
            np.sin(phase + vibrato)
            + 0.15 * np.sin(2 * phase)
            + 0.04 * np.sin(3 * phase)
        )
        envelope = np.minimum(t / 0.12, 1)

    elif kind == "strings":
        sound = (
            np.sin(phase)
            + 0.25 * np.sin(2 * phase)
            + 0.10 * np.sin(3 * phase)
        )
        envelope = np.minimum(t / 0.6, 1)

    elif kind == "bell":
        sound = (
            np.sin(phase)
            + 0.35 * np.sin(2.76 * phase)
            + 0.10 * np.sin(5.4 * phase)
        )
        envelope = np.exp(-2.0 * t)

    elif kind == "drum":
        drum_phase = 2 * np.pi * (
            55 * t + 4 * (1 - np.exp(-15 * t))
        )
        sound = (
            np.sin(drum_phase)
            + 0.15 * rng.uniform(-1, 1, len(t))
        )
        envelope = np.exp(-12 * t)

    elif kind == "shaker":
        noise = rng.uniform(-1, 1, len(t))
        sound = np.diff(noise, prepend=0) * 0.5
        envelope = np.exp(-18 * t)

    else:
        raise ValueError("Unknown instrument")

    attack_time = 0.005 if kind in (
        "drum", "shaker"
    ) else 0.025

    attack = np.minimum(t / attack_time, 1)
    release = np.clip((duration - t) / 0.12, 0, 1)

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


# Original adventurous harmonic progression.
chords = [
    [38, 45, 50, 53],  # D minor
    [46, 53, 58, 62],  # B-flat major
    [41, 48, 53, 57],  # F major
    [48, 55, 60, 64],  # C major
    [38, 45, 50, 53],  # D minor
    [43, 50, 55, 58],  # G minor
    [46, 53, 58, 62],  # B-flat major
    [45, 52, 57, 61],  # A major
]

# Woodland exploration melody.
melody = [
    [74, 77, 81, 79],
    [77, 74, 70, None],
    [72, 77, 81, 84],
    [79, 76, 72, None],
    [74, 77, 81, 86],
    [82, 79, 74, None],
    [77, 74, 70, 74],
    [76, 73, 69, None],
]

# 36 measures at 96 BPM = 90 seconds.
for bar in range(36):
    start = bar * 4 * BEAT

    section = (
        bar % 8 if bar < 32
        else [4, 5, 6, 7][bar - 32]
    )

    variation = bar // 8
    chord = chords[section]

    # Layer 1: atmospheric strings.
    for note in chord:
        play(note, start, 4 * BEAT + 0.4,
             "strings", 0.035)

    # Layer 2: rhythmic plucked strings.
    pattern = [0, 2, 1, 3, 0, 2, 3, 1]

    for step, index in enumerate(pattern):
        play(chord[index] + 12,
             start + step * BEAT / 2,
             0.8, "pluck", 0.085, -0.3)

    # Layer 3: gentle harp accompaniment.
    for step in [0, 2]:
        play(chord[3] + 12,
             start + step * BEAT,
             1.8, "harp", 0.055, 0.35)

    # Layer 4: traveling flute melody.
    if variation != 2:
        for step, note in enumerate(melody[section]):
            if note is not None:
                play(note, start + step * BEAT,
                     BEAT * 0.9, "flute", 0.105, 0.15)

    else:
        # A quieter middle section.
        for step in [0, 2]:
            note = melody[section][step]

            if note is not None:
                play(note - 12, start + step * BEAT,
                     BEAT * 1.7, "flute", 0.075, 0.15)

    # Layer 5: soft woodland percussion.
    for step in [0, 2]:
        play(36, start + step * BEAT,
             0.4, "drum", 0.11)

    for step in [1, 3]:
        play(36, start + step * BEAT,
             0.3, "drum", 0.055)

    for step in range(8):
        play(60, start + step * BEAT / 2,
             0.15, "shaker", 0.018, 0.45)

    # Layer 6: magical discoveries.
    if bar % 4 == 0:
        play(chord[3] + 24,
             start + 2.5 * BEAT,
             2.2, "bell", 0.045, 0.5)


# Stereo woodland ambience.
dry = music.copy()

for delay, strength in [
    (0.16, 0.14),
    (0.32, 0.08),
    (0.48, 0.04)
]:
    offset = int(delay * SAMPLE_RATE)
    music += np.roll(
        dry[:, ::-1], offset, axis=0
    ) * strength


# Prevent clipping.
peak = np.max(np.abs(music))

if peak > 0:
    music = music / peak * 0.80

audio = (music * 32767).astype("<i2")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with wave.open(str(OUTPUT), "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(SAMPLE_RATE)
    file.writeframes(audio.tobytes())

print("Beyond the Trees successfully generated!")
print(f"File: {OUTPUT}")
print(f"Duration: {DURATION} seconds")
print(f"Tempo: {BPM} BPM")
