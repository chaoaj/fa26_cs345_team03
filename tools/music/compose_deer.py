"""
WHIMSY & WOE
Boss Soundtrack 03: The Hollow Saint

Original composition.
72 BPM, 3/4 time, 64 measures.

Angelic beauty with underlying corruption.
All instruments are mathematically synthesized.
"""

import numpy as np

from synth_engine import (
    Composition,
    SAMPLE_RATE,
    frequency,
    envelope
)

BPM = 72
BEAT = 60 / BPM
BAR = BEAT * 3
MEASURES = 64

music = Composition(BAR * MEASURES)

# Original eight-measure harmonic progression.
CHORDS = [
    [45, 52, 60, 64],  # A minor
    [41, 48, 57, 64],  # F major 7
    [48, 55, 60, 64],  # C major
    [43, 50, 59, 62],  # G major
    [45, 52, 57, 60],  # A minor
    [38, 45, 53, 57],  # D minor
    [41, 48, 57, 60],  # F major
    [40, 47, 56, 62],  # E dominant 7
]

# Original melodic signature.
MELODY = [
    [(0, 76, 2), (2, 72, 1)],
    [(0, 74, 1), (1, 72, 2)],
    [(0, 67, 1), (1, 72, 1), (2, 76, 1)],
    [(0, 74, 2), (2, 71, 1)],
    [(0, 72, 1.5), (1.5, 69, 1.5)],
    [(0, 65, 1), (1, 69, 1), (2, 74, 1)],
    [(0, 72, 2), (2, 69, 1)],
    [(0, 68, 1), (1, 71, 1), (2, 76, 1)],
]

MELODY_B = [
    [(0, 81, 2), (2, 76, 1)],
    [(0, 77, 1.5), (1.5, 76, 1.5)],
    [(0, 72, 1), (1, 76, 1), (2, 79, 1)],
    [(0, 74, 3)],
    [(0, 76, 1), (1, 72, 1), (2, 69, 1)],
    [(0, 74, 2), (2, 77, 1)],
    [(0, 76, 1), (1, 72, 2)],
    [(0, 71, 1), (1, 68, 2)],
]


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


def choir(bar, pitch, beats, volume, pan=0):
    # Ethereal flute ensemble replacing synthesized vocals.
    note(
        bar, 0, pitch, beats,
        "flute", volume * 0.85, pan
    )

    # Soft octave reinforcement.
    note(
        bar, 0.25, pitch - 12, beats - 0.25,
        "flute", volume * 0.30, -pan
    )


for bar in range(MEASURES):

    chord = CHORDS[bar % 8]
    root = chord[0]

    # Emotional progression.
    if bar < 8:
        intensity = 0.55
    elif bar < 24:
        intensity = 0.80
    elif bar < 40:
        intensity = 0.95
    elif bar < 56:
        intensity = 1.10
    else:
        intensity = 0.65

    # Sacred atmospheric foundation.
    for i, pitch in enumerate(chord):

        note(
            bar, 0, pitch, 3.25,
            "pad",
            0.040 * intensity,
            [-0.65, -0.2, 0.2, 0.65][i]
        )

    # Gentle sustained bass.
    note(
        bar, 0, root, 2.8,
        "bass", 0.10 * intensity
    )

    # Consistent waltz accompaniment.
    for offset, pitch in [
        (0, chord[1]),
        (1, chord[2]),
        (2, chord[3])
    ]:

        note(
            bar, offset, pitch, 0.9,
            "strings",
            0.040 * intensity,
            -0.35
        )

    # Angelic flute harmonies.
    if bar >= 8:

        choir(
            bar, chord[2] + 12,
            3.25, 0.085 * intensity,
            -0.45
        )

        choir(
            bar, chord[3] + 12,
            3.25, 0.075 * intensity,
            0.45
        )

    # Alternate original melodic phrases.
    phrase = (
        MELODY
        if (bar // 8) % 2 == 0
        else MELODY_B
    )

    for offset, pitch, length in phrase[bar % 8]:

        note(
            bar, offset, pitch, length,
            "flute",
            0.30 * intensity,
            0.15
        )

        # Emotional string reinforcement.
        if 24 <= bar < 56:

            note(
                bar, offset, pitch - 12,
                length,
                "strings",
                0.09 * intensity,
                -0.25
            )

    # Restrained sacred bells.
    if bar % 4 == 0:

        note(
            bar, 0, chord[3] + 12,
            2.8,
            "bell", 0.045, 0.35
        )

    # Dread gradually emerges beneath the beauty.
    if 24 <= bar < 40:

        note(
            bar, 0, 52, 3.2,
            "strings", 0.055, -0.55
        )

        if bar % 4 == 3:

            note(
                bar, 1, 56, 1.8,
                "strings", 0.065, 0.5
            )

    # The corrupted saint reaches full intensity.
    if 40 <= bar < 56:

        choir(
            bar, chord[1],
            3.25, 0.10, 0
        )

        note(
            bar, 0, root - 12,
            2.8,
            "bass", 0.07
        )

        note(
            bar, 0, 36, 1.2,
            "drum", 0.075
        )

        for offset in [0, 1, 2]:

            note(
                bar, offset,
                chord[int(offset) + 1],
                0.85,
                "strings", 0.09, 0.4
            )

    # Return to the sacred opening.
    if bar >= 56:

        note(
            bar, 0, chord[2],
            2.8,
            "strings", 0.055, -0.4
        )


music.ambience()
music.export("/tmp/ww-boss-deer.wav")

print("Composition: The Hollow Saint")
print("Original boss soundtrack completed.")
