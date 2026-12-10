"""
WHIMSY & WOE
Boss Soundtrack 04: A Broken Song

Original composition for the Corrupted Bird.
Fast, mischievous, evasive and playful.

152 BPM, 4/4 time, 96 measures.
No external melodies or audio samples.
"""

import numpy as np

from synth_engine import (
    Composition,
    SAMPLE_RATE,
    frequency,
    envelope
)

BPM = 152
BEAT = 60 / BPM
BAR = BEAT * 4
MEASURES = 96

music = Composition(BAR * MEASURES)

def realistic_flute(start, pitch, duration, volume, pan):

    t = np.arange(
        int(duration * SAMPLE_RATE)
    ) / SAMPLE_RATE

    f = frequency(pitch)

    rng = np.random.default_rng(
        int(start * 1000) + pitch
    )

    # Natural vibrato develops after the attack.
    vibrato_depth = 0.0035 * np.clip(
        (t - 0.18) / 0.45, 0, 1
    )

    vibrato = vibrato_depth * np.sin(
        2 * np.pi * 5.1 * t
    )

    # Subtle pitch movement.
    drift = 0.0012 * np.sin(
        2 * np.pi * 1.3 * t
    )

    instantaneous_frequency = f * (
        1 + vibrato + drift
    )

    phase = 2 * np.pi * np.cumsum(
        instantaneous_frequency
    ) / SAMPLE_RATE

    # Changing harmonic content.
    attack_color = np.exp(-5 * t)

    tone = (
        np.sin(phase)
        + (0.16 + 0.12 * attack_color)
          * np.sin(2 * phase)
        + 0.075 * np.sin(3 * phase)
        + 0.025 * np.sin(4 * phase)
        + 0.012 * np.sin(5 * phase)
    )

    # Filtered breath noise.
    noise = rng.normal(0, 1, len(t))

    spectrum = np.fft.rfft(noise)
    frequencies = np.fft.rfftfreq(
        len(t), 1 / SAMPLE_RATE
    )

    breath_filter = np.exp(
        -((frequencies - 2400) / 1400) ** 2
    )

    breath = np.fft.irfft(
        spectrum * breath_filter,
        n=len(t)
    )

    breath /= max(
        np.max(np.abs(breath)), 0.000001
    )

    breath_strength = (
        0.055 + 0.12 * np.exp(-8 * t)
    )

    signal = tone + breath * breath_strength

    # Natural variation in blowing pressure.
    signal *= (
        1 + 0.025 * np.sin(2 * np.pi * 3.7 * t)
    )

    # Smooth attack and release.
    signal *= envelope(
        t,
        duration,
        min(0.09, duration * 0.2),
        min(0.18, duration * 0.3)
    )

    signal /= max(
        np.max(np.abs(signal)), 0.000001
    )

    indices = (
        np.arange(len(signal))
        + int(start * SAMPLE_RATE)
    ) % music.samples

    left = np.sqrt((1 - pan) / 2)
    right = np.sqrt((1 + pan) / 2)

    np.add.at(
        music.audio[:, 0],
        indices,
        signal * volume * left
    )

    np.add.at(
        music.audio[:, 1],
        indices,
        signal * volume * right
    )


def note(bar, offset, pitch, length,
         instrument, volume, pan=0):

    start = bar * BAR + offset * BEAT
    duration = length * BEAT

    if instrument == "flute":
        realistic_flute(
            start, pitch, duration, volume, pan
        )
    else:
        music.add(
            start, pitch, duration,
            instrument, volume, pan
        )



# Playful minor-key harmonic progression.
CHORDS = [
    [45, 52, 57, 60],
    [43, 50, 55, 59],
    [41, 48, 53, 57],
    [40, 47, 52, 56],
    [45, 52, 57, 60],
    [48, 55, 60, 64],
    [38, 45, 53, 57],
    [40, 47, 52, 56],
]

# Original high-register flute signature.
# Offset, MIDI pitch, duration.
MELODY = [
    [(0, 81, 0.45), (0.5, 84, 0.45),
     (1, 88, 0.7), (2, 86, 0.45),
     (2.5, 84, 0.45), (3, 81, 0.7)],

    [(0, 83, 0.45), (0.5, 86, 0.45),
     (1, 91, 0.8), (3, 86, 0.4)],

    [(0, 84, 0.45), (0.5, 81, 0.45),
     (1, 77, 0.8), (2, 81, 0.45),
     (2.5, 84, 0.45), (3, 89, 0.8)],

    [(0, 88, 0.45), (0.5, 83, 0.45),
     (1, 80, 0.8), (2.5, 83, 0.4),
     (3, 88, 0.7)],

    [(0, 81, 0.45), (0.5, 84, 0.45),
     (1, 88, 0.45), (1.5, 93, 0.8)],

    [(0, 91, 0.45), (0.5, 88, 0.45),
     (1, 84, 0.8), (2, 88, 0.45),
     (2.5, 91, 0.8)],

    [(0, 86, 0.45), (0.5, 89, 0.45),
     (1, 93, 0.8), (2.5, 89, 0.45),
     (3, 86, 0.7)],

    [(0, 83, 0.45), (0.5, 80, 0.45),
     (1, 88, 0.7), (3, 80, 0.45)],
]

# A second phrase with deliberate disappearances.
EVASIVE = [
    [(0, 81, 0.4), (0.5, 88, 0.4),
     (1, 93, 0.65)],

    [(2, 91, 0.4), (2.5, 86, 0.4),
     (3, 83, 0.65)],

    [(0, 89, 0.4), (0.5, 84, 0.4),
     (1, 81, 0.65), (3, 89, 0.4)],

    [],

    [(0, 84, 0.4), (0.5, 88, 0.4),
     (1, 93, 0.65), (3, 88, 0.4)],

    [(1, 91, 0.4), (1.5, 88, 0.4),
     (2, 84, 0.65)],

    [(0, 86, 0.4), (0.5, 89, 0.4),
     (1, 93, 0.65)],

    [(2, 88, 0.4), (2.5, 83, 0.4),
     (3, 80, 0.65)],
]


for bar in range(MEASURES):

    chord = CHORDS[bar % 8]
    root = chord[0]

    # Musical development.
    if bar < 8:
        intensity = 0.60
    elif bar < 24:
        intensity = 0.85
    elif bar < 40:
        intensity = 1.00
    elif bar < 56:
        intensity = 0.75
    elif bar < 80:
        intensity = 1.15
    elif bar < 88:
        intensity = 0.90
    else:
        intensity = 0.60

    # Soft background harmony.
    for i, pitch in enumerate(chord):
        note(
            bar, 0, pitch, 4.15,
            "pad", 0.035 * intensity,
            [-0.6, -0.2, 0.2, 0.6][i]
        )

    # Bouncy bass rhythm.
    for offset, pitch in [
        (0, root),
        (1, chord[1]),
        (2, root),
        (3, chord[1])
    ]:
        note(
            bar, offset, pitch, 0.65,
            "bass", 0.12 * intensity
        )

    # Consistent percussion underneath the melody.
    for offset, strength in [
        (0, 1.0),
        (1, 0.45),
        (2, 0.85),
        (3, 0.45)
    ]:
        note(
            bar, offset, 36, 0.65,
            "drum", 0.15 * intensity * strength
        )

    # Short rhythmic string accompaniment.
    for i in range(8):

        offset = i * 0.5

        note(
            bar, offset,
            chord[i % 4] + 12,
            0.42,
            "strings",
            0.045 * intensity,
            -0.35 if i % 2 == 0 else 0.35
        )

    # Alternate between grounded and evasive phrases.
    evasive = (
        24 <= bar < 40
        or 56 <= bar < 72
    )

    phrase = EVASIVE if evasive else MELODY

    # The bird moves around the stereo field.
    pan = -0.45 if (bar // 2) % 2 == 0 else 0.45

    for offset, pitch, length in phrase[bar % 8]:

        note(
            bar, offset, pitch, length,
            "flute",
            0.24 * intensity,
            pan
        )

        # Quiet lower flute reinforces selected notes.
        if 40 <= bar < 56 or 72 <= bar < 80:

            if offset in [0, 2]:

                note(
                    bar, offset, pitch - 12,
                    length,
                    "flute", 0.065, -pan
                )

    # Quick ascending takeoff flourish.
    if bar in [23, 39, 55, 71, 79]:

        for i, pitch in enumerate(
            [81, 84, 88, 93]
        ):
            note(
                bar, 3 + i * 0.25,
                pitch, 0.22,
                "flute", 0.13,
                -0.45 + i * 0.30
            )

    # Darker accompaniment during peak corruption.
    if 56 <= bar < 80:

        note(
            bar, 0, root - 12, 3.8,
            "bass", 0.055
        )

        for offset in [0.5, 1.5, 2.5, 3.5]:

            note(
                bar, offset, chord[2],
                0.42,
                "strings", 0.065, 0.25
            )


music.ambience()
music.export("/tmp/ww-boss-bird.wav")

print("Composition: A Broken Song")
print("Original boss soundtrack completed.")
