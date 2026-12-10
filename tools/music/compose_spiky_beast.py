"""
WHIMSY & WOE
Thorns of Malice - Version 2

Original melodic fantasy composition.
100 BPM, 4/4 time, 64 measures.
No external melodies or audio samples.
"""

from synth_engine import Composition

BPM = 100
BEAT = 60 / BPM
BAR = BEAT * 4
MEASURES = 64

music = Composition(BAR * MEASURES)

# Four-bar harmonic progression:
# D minor, Bb major, F major, C major.
CHORDS = [
    [50, 53, 57],
    [46, 53, 58],
    [48, 53, 57],
    [48, 52, 55],
]

ROOTS = [38, 34, 41, 36]

# Original four-bar melodic phrase.
MELODY = [
    [(0, 69, 1.5), (1.5, 65, 0.5),
     (2, 64, 1), (3, 62, 1)],

    [(0, 65, 1), (1, 70, 1.5),
     (2.5, 69, 0.5), (3, 65, 1)],

    [(0, 67, 0.5), (0.5, 69, 1.5),
     (2, 72, 1), (3, 69, 1)],

    [(0, 67, 1.5), (1.5, 64, 0.5),
     (2, 62, 2)],
]

# Alternate melodic phrase for variation.
MELODY_B = [
    [(0, 74, 2), (2, 72, 1), (3, 69, 1)],
    [(0, 70, 1.5), (1.5, 65, 0.5),
     (2, 69, 2)],
    [(0, 72, 1), (1, 69, 1),
     (2, 65, 1.5), (3.5, 67, 0.5)],
    [(0, 64, 1), (1, 67, 1),
     (2, 62, 2)],
]


def note(bar, offset, pitch, length,
         instrument, volume, pan=0):

    music.add(
        bar * BAR + offset * BEAT,
        pitch,
        length * BEAT,
        instrument,
        volume,
        pan
    )


for bar in range(MEASURES):

    chord = CHORDS[bar % 4]
    root = ROOTS[bar % 4]

    hostile = 28 <= bar < 48

    # Section dynamics.
    if bar < 12:
        intensity = 0.55
    elif bar < 28:
        intensity = 0.65 + 0.25 * (bar - 12) / 15
    elif bar < 48:
        intensity = 1.15
    elif bar < 56:
        intensity = 0.65
    else:
        intensity = 0.65 - 0.10 * (bar - 56) / 7

    # Brief pause before the corruption.
    if bar == 27:
        for i, pitch in enumerate(chord):
            note(
                bar, 0, pitch, 2.5,
                "pad", 0.09,
                [-0.5, 0, 0.5][i]
            )

        note(bar, 0, root, 2, "bass", 0.12)
        continue

    # Warm, sustained harmony.
    for i, pitch in enumerate(chord):
        note(
            bar, 0, pitch, 4.15,
            "pad",
            0.085 * intensity,
            [-0.6, 0, 0.6][i]
        )

    # Stable bass rhythm.
    if hostile:
        for offset in [0, 1, 2, 3]:
            note(
                bar, offset, root, 0.85,
                "bass", 0.17
            )
    else:
        for offset in [0, 2]:
            note(
                bar, offset, root, 1.8,
                "bass", 0.13 * intensity
            )

    # Consistent rhythmic foundation.
    if hostile:
        for offset, strength in [
            (0, 1.0),
            (1, 0.55),
            (2, 0.90),
            (3, 0.65)
        ]:
            note(
                bar, offset, 36, 0.8,
                "drum", 0.24 * strength
            )
    else:
        for offset in [0, 2]:
            note(
                bar, offset, 36, 0.8,
                "drum", 0.11 * intensity
            )

    # Alternate phrases every four measures.
    phrase = (
        MELODY
        if (bar // 4) % 2 == 0
        else MELODY_B
    )

    # Main recognizable melody.
    for offset, pitch, length in phrase[bar % 4]:

        if hostile:

            note(
                bar, offset, pitch, length,
                "strings", 0.24, -0.25
            )

            note(
                bar, offset, pitch - 12, length,
                "strings", 0.09, 0.35
            )

            note(
                bar, offset, pitch, length,
                "flute", 0.08, 0.20
            )

        else:

            note(
                bar, offset, pitch, length,
                "flute",
                0.22 * intensity,
                0.15
            )

    # Defensive layers gradually accumulate.
    if 12 <= bar < 28:

        for offset in [0, 1, 2, 3]:
            pitch = chord[int(offset) % 3] + 12

            note(
                bar, offset, pitch, 0.8,
                "strings",
                0.055 * intensity,
                -0.45
            )

    # Corruption introduces driving eighth notes.
    if hostile:

        for i in range(8):
            pitch = chord[i % 3]

            note(
                bar, i * 0.5, pitch, 0.44,
                "strings",
                0.11 if i % 2 == 0 else 0.07,
                -0.5 if i % 2 == 0 else 0.5
            )

        # Stronger sustained harmony.
        note(
            bar, 0, chord[2], 3.8,
            "strings", 0.10, 0.4
        )

    # Purification restores the gentle atmosphere.
    if 48 <= bar < 56:

        note(
            bar, 0, chord[2] + 12, 3.8,
            "strings", 0.075, -0.4
        )

    # Soft background strings in the opening and ending.
    if bar < 12 or bar >= 56:

        note(
            bar, 0, chord[1], 3.8,
            "strings", 0.065, -0.4
        )


music.ambience()
music.export("/tmp/ww-boss-spiky-beast.wav")

print("Composition: Thorns of Malice - Version 2")
print("Original boss soundtrack completed.")
