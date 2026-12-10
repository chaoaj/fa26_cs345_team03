"""
WHIMSY & WOE
Boss Soundtrack 01: The Fallen Watcher

Original composition for the Corrupted Owl.
No external melodies, recordings, or samples.

Tempo: 85 BPM
Meter: 7/8
Length: 64 measures
"""

from synth_engine import Composition

BPM = 85
EIGHTH = 60 / BPM / 2
BAR = EIGHTH * 7
MEASURES = 64

music = Composition(BAR * MEASURES)

# Original eight-note Owl signature.
# E5, B4, C5, G4, D5, F4, A4, B4
MOTIF = [76, 71, 72, 67, 74, 65, 69, 71]

# Original harmonic progression.
CHORDS = [
    [40, 47, 53, 59],
    [36, 43, 52, 59],
    [41, 48, 54, 60],
    [35, 42, 48, 57],
    [43, 50, 56, 62],
    [38, 45, 53, 60],
    [41, 47, 52, 60],
    [35, 47, 53, 57],
]


def note(bar, offset, pitch, length,
         instrument, volume, pan=0):

    # Soften bright instruments for extended gameplay.
    if instrument == "bell":
        volume *= 0.75
    elif instrument == "metal":
        volume *= 0.85

    music.add(
        bar * BAR + offset * EIGHTH,
        pitch,
        length * EIGHTH,
        instrument,
        volume,
        pan
    )


def owl_melody(bar, variation=0, volume=0.24):

    pitches = MOTIF.copy()

    if variation == 1:
        pitches = pitches[4:] + pitches[:4]

    elif variation == 2:
        pitches = [
            76, 70, 72, 66,
            74, 65, 68, 71
        ]

    elif variation == 3:
        pitches = [
            76, 83, 72, 79,
            74, 77, 69, 71
        ]

    offsets = [0, 2, 3.5, 5, 7, 8.5, 10, 12]
    lengths = [2.4, 1.5, 1.4, 2, 1.4, 1.3, 2, 2.8]

    for i, pitch in enumerate(pitches):
        note(
            bar,
            offsets[i],
            pitch,
            lengths[i],
            "bell",
            volume,
            -0.25 if i % 2 == 0 else 0.25
        )


for bar in range(MEASURES):

    chord = CHORDS[bar % len(CHORDS)]
    root = chord[0]

    # I: Eyes in the Darkness
    if bar < 8:
        intensity = 0.45

    # II: The Watcher Awakens
    elif bar < 24:
        intensity = 0.80

    # III: Shattered Wings
    elif bar < 32:
        intensity = 0.95

    # IV: The Fallen Watcher
    elif bar < 48:
        intensity = 1.25

    # V: Beneath the Feathers
    elif bar < 56:
        intensity = 0.60

    # VI: The Endless Vigil
    else:
        intensity = 0.65 - 0.20 * (bar - 56) / 7

    # Atmospheric harmonic foundation.
    for i, pitch in enumerate(chord):
        note(
            bar, 0, pitch, 7.6,
            "pad",
            0.075 * intensity,
            [-0.65, -0.2, 0.2, 0.65][i]
        )

    # Low sustained tension.
    note(
        bar, 0, root - 12, 6.8,
        "bass", 0.14 * intensity
    )

    # Opening: distant calls in the forest.
    if bar < 8:
        if bar % 2 == 0:
            note(bar, 1, MOTIF[bar], 3.5,
                 "bell", 0.20, -0.4)

            note(bar, 5, MOTIF[bar] - 12, 2.5,
                 "bell", 0.10, 0.5)

    # Main battle melody.
    elif bar < 24:
        if bar % 2 == 0:
            owl_melody(
                bar,
                variation=(bar // 8) % 2,
                volume=0.25
            )

    # Corruption and dissonance.
    elif bar < 32:
        if bar % 2 == 0:
            owl_melody(bar, variation=2, volume=0.26)

        note(bar, 3, root + 18, 3.5,
             "strings", 0.13, -0.45)

        note(bar, 5, root + 19, 2.5,
             "metal", 0.09, 0.45)

    # Full battle climax.
    elif bar < 48:
        if bar % 2 == 0:
            owl_melody(
                bar,
                variation=3 if bar >= 40 else 0,
                volume=0.30
            )

        for offset in [0, 3, 5]:
            note(
                bar, offset, root + 12, 1.8,
                "brass", 0.12, -0.25
            )

        for offset in [1, 4, 6]:
            note(
                bar, offset, chord[2] + 12, 0.8,
                "strings", 0.10, 0.5
            )

    # Atmospheric breakdown.
    elif bar < 56:
        if bar % 2 == 0:
            owl_melody(bar, variation=1, volume=0.17)

        note(bar, 0, chord[3] + 12, 6.5,
             "flute", 0.12, 0.3)

    # Return to the opening atmosphere.
    else:
        if bar % 2 == 0:
            note(bar, 1, MOTIF[bar % 8], 3.5,
                 "bell", 0.17, -0.4)

    # Asymmetric 3+2+2 percussion.
    if 8 <= bar < 48:

        for offset, strength in [
            (0, 1.0),
            (3, 0.65),
            (5, 0.80)
        ]:
            note(
                bar, offset, 36, 1.8,
                "drum",
                0.23 * strength * intensity
            )

        for offset in [2.5, 4.5, 6.5]:
            note(
                bar, offset, 72, 0.65,
                "metal",
                0.045 * intensity,
                0.45
            )

    # Sustained strings throughout the battle.
    if 8 <= bar < 56:

        note(
            bar, 0, chord[1] + 12, 4,
            "strings",
            0.12 * intensity,
            -0.5
        )

        note(
            bar, 3, chord[2] + 12, 4.2,
            "strings",
            0.10 * intensity,
            0.5
        )


music.ambience()
music.export("/tmp/ww-boss-owl.wav")

print("Composition: The Fallen Watcher")
print("Original boss soundtrack completed.")
