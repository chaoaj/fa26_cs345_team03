"""
WHIMSY & WOE
Boss Soundtrack 06: The Ruined Guardian

Original composition for the Corrupted Bear.

Light flute represents the fallen guardian.
Heavy war drums represent strength and permanent damage.

80 BPM, 4/4 time, 60 measures.
No external melodies or audio samples.
"""

import numpy as np

from synth_engine import (
    Composition,
    SAMPLE_RATE,
    frequency,
    envelope
)

BPM = 80
BEAT = 60 / BPM
BAR = BEAT * 4
MEASURES = 60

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



# ==================================================
# ORIGINAL WAR DRUM SYNTHESIZER
# ==================================================


def war_drum(bar, offset, strength, pan=0, tuning=1.0):

    start = bar * BAR + offset * BEAT
    duration = 1.8

    t = np.arange(
        int(duration * SAMPLE_RATE)
    ) / SAMPLE_RATE

    rng = np.random.default_rng(
        int(start * 1000) + int(tuning * 100)
    )

    # Deep fundamental with a powerful pitch drop.
    fundamental = (
        42 + 85 * np.exp(-22 * t)
    ) * tuning

    phase = (
        2 * np.pi
        * np.cumsum(fundamental)
        / SAMPLE_RATE
    )

    # Multiple resonating drumhead modes.
    body = (
        1.00 * np.sin(phase)
        + 0.85 * np.sin(phase * 1.58)
        + 0.55 * np.sin(phase * 2.14)
        + 0.30 * np.sin(phase * 2.91)
    )

    body *= np.exp(-3.6 * t)

    # Audible low-mid punch.
    punch = (
        np.sin(2 * np.pi * 110 * tuning * t)
        + 0.45 * np.sin(
            2 * np.pi * 165 * tuning * t
        )
    ) * np.exp(-13 * t)

    # Drumskin impact.
    noise = rng.normal(0, 1, len(t))

    spectrum = np.fft.rfft(noise)

    frequencies = np.fft.rfftfreq(
        len(t), 1 / SAMPLE_RATE
    )

    skin_filter = np.exp(
        -((frequencies - 650) / 500) ** 2
    )

    skin = np.fft.irfft(
        spectrum * skin_filter,
        n=len(t)
    )

    skin /= max(
        np.max(np.abs(skin)), 0.000001
    )

    skin *= np.exp(-28 * t)

    signal = (
        body
        + 0.65 * punch
        + 0.48 * skin
    )

    # Soft saturation adds weight without hard clipping.
    signal = np.tanh(signal * 1.35)

    signal *= envelope(
        t, duration, 0.003, 0.20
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
        signal * strength * left
    )

    np.add.at(
        music.audio[:, 1],
        indices,
        signal * strength * right
    )


# ==================================================
# HARMONIC FOUNDATION
# ==================================================

CHORDS = [
    [38, 45, 53, 57],
    [34, 41, 50, 53],
    [41, 48, 57, 60],
    [36, 43, 52, 55],
    [38, 45, 53, 57],
    [43, 50, 58, 62],
    [34, 41, 50, 53],
    [33, 40, 49, 55],
]


# ==================================================
# THE GUARDIAN'S ORIGINAL MELODY
# ==================================================

MELODY = [
    [(0, 77, 1.5), (1.5, 76, 0.5),
     (2, 74, 2)],

    [(0, 70, 1), (1, 74, 1),
     (2, 77, 2)],

    [(0, 81, 2), (2, 79, 1),
     (3, 77, 1)],

    [(0, 76, 1.5), (1.5, 79, 0.5),
     (2, 72, 2)],

    [(0, 74, 1), (1, 77, 1),
     (2, 81, 2)],

    [(0, 79, 1), (1, 82, 1),
     (2, 86, 2)],

    [(0, 84, 1.5), (1.5, 81, 0.5),
     (2, 77, 2)],

    [(0, 76, 1), (1, 73, 1),
     (2, 69, 2)],
]


# More powerful variation during combat.
BATTLE_MELODY = [
    [(0, 77, 1), (1, 81, 1),
     (2, 86, 2)],

    [(0, 82, 1.5), (1.5, 81, 0.5),
     (2, 77, 2)],

    [(0, 81, 1), (1, 84, 1),
     (2, 89, 2)],

    [(0, 88, 1), (1, 84, 1),
     (2, 79, 2)],

    [(0, 81, 1), (1, 77, 1),
     (2, 86, 2)],

    [(0, 82, 1), (1, 86, 1),
     (2, 91, 2)],

    [(0, 89, 1.5), (1.5, 86, 0.5),
     (2, 82, 2)],

    [(0, 81, 1), (1, 76, 1),
     (2, 73, 2)],
]


# ==================================================
# COMPOSITION
# ==================================================

for bar in range(MEASURES):

    chord = CHORDS[bar % 8]
    root = chord[0]

    if bar < 10:

        # The Forgotten Guardian.
        flute = 0.25
        drums = 0.10
        rhythm = 0.40

    elif bar < 20:

        # Heavy Footsteps.
        flute = 0.27
        drums = 0.23
        rhythm = 0.65

    elif bar < 30:

        # The First Wounds.
        flute = 0.29
        drums = 0.31
        rhythm = 0.80

    elif bar < 40:

        # Spreading Decay.
        flute = 0.31
        drums = 0.37
        rhythm = 1.0

    elif bar < 50:

        # Unrelenting Strength.
        flute = 0.35
        drums = 0.44
        rhythm = 1.20

    else:

        # The Guardian Remains.
        progress = (bar - 50) / 9

        flute = 0.30 - 0.05 * progress
        drums = 0.30 - 0.20 * progress
        rhythm = 0.80 - 0.40 * progress


    # Restrained background harmony.
    for i, pitch in enumerate(chord):

        note(
            bar, 0, pitch, 4.15,
            "pad", 0.035,
            [-0.65, -0.2, 0.2, 0.65][i]
        )


    # Sustained, sorrowful strings.
    note(
        bar, 0, chord[2], 3.9,
        "strings", 0.055 * rhythm, -0.4
    )

    note(
        bar, 0, chord[3], 3.9,
        "strings", 0.045 * rhythm, 0.4
    )


    # The light flute remains present throughout.
    phrase = (
        BATTLE_MELODY
        if 30 <= bar < 50
        else MELODY
    )

    for offset, pitch, length in phrase[bar % 8]:

        note(
            bar, offset, pitch, length,
            "flute", flute * 0.55, -0.12
        )

        # Gentle octave reinforcement at the climax.
        if 40 <= bar < 50 and length >= 1.5:

            note(
                bar, offset, pitch - 12,
                length, "flute", 0.035, 0.30
            )


    # Deep bass supports the war drums.
    note(
        bar, 0, root - 12, 3.8,
        "bass", 0.045 * rhythm
    )


    # ==============================================
    # WAR DRUM PROGRESSION
    # ==============================================

    if bar < 10:

        pattern = [
            (0, 1.0),
            (2, 0.60)
        ]

    elif bar < 20:

        pattern = [
            (0, 1.0),
            (1.5, 0.40),
            (2, 0.80)
        ]

    elif bar < 30:

        pattern = [
            (0, 1.0),
            (1, 0.45),
            (2, 0.85),
            (3, 0.55)
        ]

    elif bar < 40:

        pattern = [
            (0, 1.0),
            (0.75, 0.35),
            (1.5, 0.65),
            (2, 0.90),
            (2.75, 0.40),
            (3.5, 0.65)
        ]

    elif bar < 50:

        pattern = [
            (0, 1.0),
            (0.5, 0.35),
            (1, 0.70),
            (1.5, 0.45),
            (2, 0.95),
            (2.5, 0.40),
            (3, 0.75),
            (3.5, 0.55)
        ]

    else:

        pattern = [
            (0, 1.0),
            (2, 0.65)
        ]


    for i, (offset, strength) in enumerate(pattern):

        war_drum(
            bar,
            offset,
            drums * strength * 1.55,
            pan=-0.20 if i % 2 == 0 else 0.20,
            tuning=1.0 if i % 2 == 0 else 1.18
        )


    # Additional distant drums during peak corruption.
    if 30 <= bar < 50:

        for offset in [0, 2]:

            war_drum(
                bar,
                offset + 0.025,
                drums * 0.75,
                pan=0.45,
                tuning=0.82
            )


    # Rhythmic strings reinforce accumulating damage.
    if 20 <= bar < 50:

        for offset in [0, 1, 2, 3]:

            note(
                bar, offset,
                chord[1],
                0.75,
                "strings",
                0.045 * rhythm,
                0.25
            )


music.ambience()
music.export("/tmp/ww-boss-bear.wav")

print("Composition: The Ruined Guardian")
print("Original boss soundtrack completed.")
