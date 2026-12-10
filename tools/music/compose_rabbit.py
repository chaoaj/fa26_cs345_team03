"""
WHIMSY & WOE
Boss Soundtrack 05: Venom in the Shadows

Original composition for the Corrupted Rabbit.

Two competing flute melodies represent family,
betrayal and accumulating corruption.

144 BPM, 4/4 time, 96 measures.
No external melodies or audio samples.
"""

import numpy as np

from synth_engine import (
    Composition,
    SAMPLE_RATE,
    frequency,
    envelope
)

BPM = 144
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



# E minor harmonic foundation.
CHORDS = [
    [40, 47, 55, 59],
    [36, 43, 52, 55],
    [43, 50, 59, 62],
    [38, 45, 54, 57],
    [40, 47, 55, 59],
    [45, 52, 57, 60],
    [36, 43, 52, 55],
    [35, 42, 51, 57],
]

# The family melody.
# High, expressive and emotionally vulnerable.
LIGHT = [
    [(0, 83, 1.5), (1.5, 79, 0.5),
     (2, 76, 1), (3, 78, 1)],

    [(0, 79, 2), (2, 81, 1),
     (3, 84, 1)],

    [(0, 86, 1.5), (1.5, 83, 0.5),
     (2, 79, 2)],

    [(0, 81, 1), (1, 78, 1),
     (2, 74, 2)],

    [(0, 76, 1), (1, 79, 1),
     (2, 83, 2)],

    [(0, 84, 1.5), (1.5, 81, 0.5),
     (2, 76, 2)],

    [(0, 79, 1), (1, 84, 1),
     (2, 88, 1), (3, 84, 1)],

    [(0, 81, 1), (1, 78, 1),
     (2, 75, 1), (3, 78, 1)],
]

# The betrayal melody.
# Lower, persistent and increasingly threatening.
DARK = [
    [(0, 64, 0.8), (1, 67, 0.8),
     (2, 71, 0.8), (3, 67, 0.8)],

    [(0, 60, 0.8), (1, 64, 0.8),
     (2, 67, 0.8), (3, 64, 0.8)],

    [(0, 62, 0.8), (1, 67, 0.8),
     (2, 71, 0.8), (3, 67, 0.8)],

    [(0, 62, 0.8), (1, 66, 0.8),
     (2, 69, 0.8), (3, 66, 0.8)],

    [(0, 64, 0.8), (1, 67, 0.8),
     (2, 71, 0.8), (3, 64, 0.8)],

    [(0, 60, 0.8), (1, 64, 0.8),
     (2, 69, 0.8), (3, 64, 0.8)],

    [(0, 60, 0.8), (1, 64, 0.8),
     (2, 67, 0.8), (3, 72, 0.8)],

    [(0, 59, 0.8), (1, 63, 0.8),
     (2, 66, 0.8), (3, 69, 0.8)],
]

# Faster, desperate variation of the family melody.
LIGHT_BATTLE = [
    [(0, 83, 0.45), (0.5, 81, 0.45),
     (1, 79, 0.9), (2, 76, 0.45),
     (2.5, 79, 0.45), (3, 83, 0.9)],

    [(0, 84, 0.9), (1, 79, 0.45),
     (1.5, 76, 0.45), (2, 79, 0.9),
     (3, 84, 0.9)],

    [(0, 86, 0.9), (1, 83, 0.45),
     (1.5, 79, 0.45), (2, 83, 0.9),
     (3, 86, 0.9)],

    [(0, 81, 0.45), (0.5, 78, 0.45),
     (1, 74, 0.9), (2, 78, 0.45),
     (2.5, 81, 0.45), (3, 78, 0.9)],

    [(0, 76, 0.45), (0.5, 79, 0.45),
     (1, 83, 0.9), (2, 86, 0.9),
     (3, 83, 0.9)],

    [(0, 84, 0.45), (0.5, 81, 0.45),
     (1, 76, 0.9), (2, 81, 0.9),
     (3, 84, 0.9)],

    [(0, 79, 0.45), (0.5, 84, 0.45),
     (1, 88, 0.9), (2, 84, 0.45),
     (2.5, 79, 0.45), (3, 84, 0.9)],

    [(0, 81, 0.45), (0.5, 78, 0.45),
     (1, 75, 0.9), (2, 78, 0.9),
     (3, 83, 0.9)],
]



# ==================================================
# THE DUEL
# ==================================================

for bar in range(MEASURES):

    chord = CHORDS[bar % 8]
    root = chord[0]

    light = 0.0
    dark = 0.0
    rhythm = 0.40

    light_phrase = LIGHT[bar % 8]
    dark_phrase = DARK[bar % 8]

    # I: INNOCENCE
    # The family melody is introduced alone.
    if bar < 8:

        light = 0.26
        rhythm = 0.35

    # II: BETRAYAL
    # The corrupted flute introduces itself alone.
    elif bar < 16:

        dark = 0.29
        rhythm = 0.50

    # III: CONFRONTATION
    # Four-measure exchanges.
    elif bar < 32:

        progress = (bar - 16) / 15
        rhythm = 0.60 + 0.15 * progress

        if ((bar - 16) // 4) % 2 == 0:
            light = 0.28
        else:
            dark = 0.30

    # IV: ESCALATION
    # Two-measure exchanges.
    elif bar < 48:

        progress = (bar - 32) / 15
        rhythm = 0.75 + 0.20 * progress

        light_phrase = LIGHT_BATTLE[bar % 8]

        if ((bar - 32) // 2) % 2 == 0:
            light = 0.30
        else:
            dark = 0.32

    # V: DESPERATION
    # Both flutes interrupt each other.
    elif bar < 64:

        rhythm = 1.0
        light_phrase = LIGHT_BATTLE[bar % 8]

        if bar % 2 == 0:

            light = 0.32
            dark = 0.26

            # Light flute speaks first.
            light_phrase = [
                (offset, pitch, min(length, 2 - offset))
                for offset, pitch, length in light_phrase
                if offset < 2
            ]

            # Deep flute interrupts.
            dark_phrase = [
                (offset, pitch, length)
                for offset, pitch, length in dark_phrase
                if offset >= 2
            ]

        else:

            light = 0.29
            dark = 0.34

            # Deep flute speaks first.
            dark_phrase = [
                (offset, pitch, min(length, 2 - offset))
                for offset, pitch, length in dark_phrase
                if offset < 2
            ]

            # Light flute fights back.
            light_phrase = [
                (offset, pitch, length)
                for offset, pitch, length in light_phrase
                if offset >= 2
            ]

    # VI: THE FINAL BATTLE
    # Both melodies fight simultaneously.
    elif bar < 80:

        progress = (bar - 64) / 15

        light = 0.34 - 0.05 * progress
        dark = 0.32 + 0.08 * progress

        rhythm = 1.20

        light_phrase = LIGHT_BATTLE[bar % 8]

    # VII: DEFEAT
    # The family melody becomes fragmented.
    elif bar < 88:

        progress = (bar - 80) / 7

        light = 0.24 * (1 - progress)
        dark = 0.40

        rhythm = 1.10 - 0.35 * progress

        remaining_notes = max(
            1, 4 - (bar - 80) // 2
        )

        light_phrase = (
            LIGHT[bar % 8][:remaining_notes]
        )

    # VIII: CORRUPTION PREVAILS
    # The deep flute steals the family melody.
    else:

        light = 0.0
        dark = 0.34

        progress = (bar - 88) / 7
        rhythm = 0.55 - 0.30 * progress

        # Recognizable melody, lowered and twisted.
        dark_phrase = []

        for offset, pitch, length in LIGHT[bar % 8]:

            stolen_pitch = pitch - 24

            # Darken selected scale degrees.
            if pitch % 12 == 7:
                stolen_pitch -= 1
            elif pitch % 12 == 4:
                stolen_pitch -= 1

            dark_phrase.append(
                (offset, stolen_pitch, length)
            )

        # End on a lonely sustained note.
        if bar == 95:
            dark_phrase = [
                (0, 59, 1),
                (1, 63, 1),
                (2, 64, 2)
            ]

    # ==============================================
    # HARMONIC FOUNDATION
    # ==============================================

    for i, pitch in enumerate(chord):

        note(
            bar, 0, pitch, 4.15,
            "pad", 0.030,
            [-0.65, -0.2, 0.2, 0.65][i]
        )

    # ==============================================
    # LIGHT FLUTE
    # ==============================================

    if light > 0:

        for offset, pitch, length in light_phrase:

            note(
                bar, offset, pitch, length,
                "flute", light, -0.35
            )

    # ==============================================
    # CORRUPTED DEEP FLUTE
    # ==============================================

    if dark > 0:

        for offset, pitch, length in dark_phrase:

            note(
                bar, offset, pitch, length,
                "flute", dark, 0.35
            )

            # Faster attacks during the final battle.
            if 64 <= bar < 80:

                note(
                    bar, offset + 0.5,
                    pitch, 0.35,
                    "flute", dark * 0.35,
                    0.45
                )

    # ==============================================
    # BASS AND PERCUSSION
    # ==============================================

    bass_offsets = (
        [0, 1, 2, 3]
        if rhythm >= 0.75
        else [0, 2]
    )

    for offset in bass_offsets:

        note(
            bar, offset, root, 0.85,
            "bass", 0.11 * rhythm
        )

    for offset, strength in [
        (0, 1.0),
        (2, 0.85)
    ]:

        note(
            bar, offset, 36, 0.7,
            "drum",
            0.17 * rhythm * strength
        )

    if rhythm >= 0.75:

        for offset in [1, 3]:

            note(
                bar, offset, 36, 0.55,
                "drum", 0.075 * rhythm
            )

    # Poison accumulates through rhythmic layers.
    if 32 <= bar < 80:

        for i in range(8):

            note(
                bar, i * 0.5,
                chord[i % 4],
                0.40,
                "strings",
                0.045 * rhythm,
                -0.45 if i % 2 == 0 else 0.45
            )

    # Sorrow remains beneath the conflict.
    note(
        bar, 0, chord[2], 3.8,
        "strings", 0.040, 0
    )


music.ambience()
music.export("/tmp/ww-boss-rabbit.wav")

print("Composition: Venom in the Shadows")
print("Arrangement: The Duel")
print("Original boss soundtrack completed.")
