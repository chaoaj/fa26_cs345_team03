"""
WHIMSY & WOE
Boss Soundtrack 07: The Final Howl

The False Alpha.

A battle between borrowed power and genuine courage.
The player gradually reveals the Wolf's true identity
beneath its corruption.

112 BPM, 4/4 time, 112 measures.
Duration: 4 minutes.

All melodies and instruments are original.
No external recordings or samples.
"""

import numpy as np

from synth_engine import (
    Composition,
    SAMPLE_RATE,
    frequency,
    envelope
)

BPM = 112
BEAT = 60 / BPM
BAR = BEAT * 4
MEASURES = 112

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
# HARMONIC IDENTITIES
# ==================================================

CORRUPTED = [
    [38, 45, 53, 57],
    [39, 46, 55, 58],
    [34, 41, 53, 58],
    [33, 40, 49, 55],
    [38, 45, 53, 57],
    [43, 50, 58, 62],
    [39, 46, 55, 58],
    [33, 40, 49, 55],
]

TRANSITION = [
    [38, 45, 53, 57],
    [34, 41, 53, 58],
    [41, 48, 57, 60],
    [36, 43, 52, 55],
    [38, 45, 53, 57],
    [43, 50, 58, 62],
    [34, 41, 53, 58],
    [33, 40, 49, 57],
]

PURIFIED = [
    [38, 45, 54, 57],
    [43, 50, 55, 59],
    [35, 42, 54, 59],
    [45, 52, 57, 61],
    [38, 45, 54, 57],
    [43, 50, 55, 59],
    [40, 47, 55, 59],
    [38, 45, 54, 57],
]


# ==================================================
# THE CORRUPTED WOLF
# ==================================================

WOLF = [
    [(0, 62, 1), (1, 65, 0.5),
     (1.5, 69, 0.5), (2, 74, 2)],

    [(0, 63, 1), (1, 67, 1),
     (2, 70, 2)],

    [(0, 65, 1.5), (1.5, 62, 0.5),
     (2, 58, 2)],

    [(0, 61, 1), (1, 64, 1),
     (2, 69, 2)],

    [(0, 62, 1), (1, 69, 1),
     (2, 77, 2)],

    [(0, 67, 1), (1, 70, 1),
     (2, 74, 2)],

    [(0, 75, 1), (1, 70, 1),
     (2, 67, 2)],

    [(0, 64, 1), (1, 61, 1),
     (2, 57, 2)],
]


# ==================================================
# THE PLAYER'S COURAGE
# ==================================================

PLAYER = [
    [(0, 74, 2), (2, 77, 1),
     (3, 81, 1)],

    [(0, 82, 1.5), (1.5, 81, 0.5),
     (2, 77, 2)],

    [(0, 77, 1), (1, 81, 1),
     (2, 84, 2)],

    [(0, 79, 1), (1, 76, 1),
     (2, 72, 2)],

    [(0, 74, 1), (1, 77, 1),
     (2, 81, 2)],

    [(0, 82, 2), (2, 79, 1),
     (3, 74, 1)],

    [(0, 77, 1), (1, 82, 1),
     (2, 86, 2)],

    [(0, 81, 1), (1, 76, 1),
     (2, 74, 2)],
]


# ==================================================
# THE WOLF'S ORIGINAL SELF
# ==================================================

RESTORED = [
    [(0, 62, 1), (1, 66, 0.5),
     (1.5, 69, 0.5), (2, 74, 2)],

    [(0, 67, 1), (1, 71, 1),
     (2, 74, 2)],

    [(0, 66, 1.5), (1.5, 62, 0.5),
     (2, 59, 2)],

    [(0, 61, 1), (1, 64, 1),
     (2, 69, 2)],

    [(0, 62, 1), (1, 69, 1),
     (2, 78, 2)],

    [(0, 67, 1), (1, 71, 1),
     (2, 74, 2)],

    [(0, 76, 1), (1, 71, 1),
     (2, 67, 2)],

    [(0, 66, 1), (1, 64, 1),
     (2, 62, 2)],
]


# ==================================================
# DRAMATIC ORCHESTRAL IMPACT
# ==================================================

def impact(bar, offset, volume, pan=0):

    duration = 1.3

    t = np.arange(
        int(duration * SAMPLE_RATE)
    ) / SAMPLE_RATE

    start = bar * BAR + offset * BEAT

    rng = np.random.default_rng(
        int(start * 1000) + 731
    )

    f = 65 + 95 * np.exp(-22 * t)

    phase = (
        2 * np.pi * np.cumsum(f)
        / SAMPLE_RATE
    )

    body = (
        np.sin(phase)
        + 0.65 * np.sin(phase * 1.7)
        + 0.40 * np.sin(phase * 2.4)
    ) * np.exp(-5.5 * t)

    noise = rng.normal(0, 1, len(t))

    spectrum = np.fft.rfft(noise)

    frequencies = np.fft.rfftfreq(
        len(t), 1 / SAMPLE_RATE
    )

    spectrum *= np.exp(
        -((frequencies - 1100) / 800) ** 2
    )

    strike = np.fft.irfft(
        spectrum, n=len(t)
    )

    strike /= max(
        np.max(np.abs(strike)), 0.000001
    )

    signal = np.tanh(
        1.3 * (
            body
            + 0.45 * strike * np.exp(-19 * t)
        )
    )

    signal *= envelope(
        t, duration, 0.003, 0.15
    )

    signal /= max(
        np.max(np.abs(signal)), 0.000001
    )

    indices = (
        np.arange(len(signal))
        + int(start * SAMPLE_RATE)
    ) % music.samples

    np.add.at(
        music.audio[:, 0],
        indices,
        signal * volume * np.sqrt((1-pan)/2)
    )

    np.add.at(
        music.audio[:, 1],
        indices,
        signal * volume * np.sqrt((1+pan)/2)
    )




def alpha_strings(
    bar, offset, pitch, length, volume, pan=0
):

    duration = length * BEAT
    start = bar * BAR + offset * BEAT

    t = np.arange(
        int(duration * SAMPLE_RATE)
    ) / SAMPLE_RATE

    f = frequency(pitch)

    # Slow movement within the bass tone.
    drift = 0.0015 * np.sin(
        2 * np.pi * 1.8 * t
    )

    phase = (
        2 * np.pi
        * np.cumsum(f * (1 + drift))
        / SAMPLE_RATE
    )

    # Powerful fundamental frequency.
    fundamental = np.sin(phase)

    # Smooth, warm harmonics.
    harmonics = (
        0.30 * np.sin(2 * phase)
        + 0.12 * np.sin(3 * phase)
        + 0.035 * np.sin(4 * phase)
    )

    # Slight detuning creates a wider bass sound.
    resonance = (
        0.18 * np.sin(phase * 0.998)
        + 0.18 * np.sin(phase * 1.002)
    )

    # A subtle low-frequency pulse.
    movement = (
        1 + 0.035 * np.sin(
            2 * np.pi * 2.4 * t
        )
    )

    signal = (
        fundamental
        + harmonics
        + resonance
    ) * movement

    # Smooth attack and sustained resonance.
    signal *= envelope(
        t,
        duration,
        min(0.075, duration * 0.20),
        min(0.25, duration * 0.30)
    )

    signal /= max(
        np.max(np.abs(signal)), 0.000001
    )

    indices = (
        np.arange(len(signal))
        + int(start * SAMPLE_RATE)
    ) % music.samples

    np.add.at(
        music.audio[:, 0],
        indices,
        signal * volume * np.sqrt((1-pan)/2)
    )

    np.add.at(
        music.audio[:, 1],
        indices,
        signal * volume * np.sqrt((1+pan)/2)
    )


def phrase(
    bar, melody, volume,
    instrument, pan=0,
    transpose=0, shorten=1.0
):

    for offset, pitch, length in melody:

        if instrument == "alpha_strings":

            alpha_strings(
                bar, offset,
                pitch + transpose,
                length * shorten,
                volume, pan
            )

        else:

            note(
                bar, offset,
                pitch + transpose,
                length * shorten,
                instrument, volume, pan
            )


# ==================================================
# THE BATTLE
# ==================================================

for bar in range(MEASURES):

    index = bar % 8

    chord = CORRUPTED[index]

    wolf = 0.0
    player = 0.0
    restored = 0.0

    aggression = 0.0
    strings = 0.055

    # I: THE FALSE ALPHA
    if bar < 16:

        wolf = 0.32
        aggression = 0.36
        strings = 0.10

    # II: BORROWED STRENGTH
    elif bar < 32:

        wolf = 0.36
        aggression = 0.44
        strings = 0.13

        if bar >= 28:
            player = 0.075

    # III: THE FIRST DOUBT
    elif bar < 48:

        chord = TRANSITION[index]

        progress = (bar - 32) / 15

        wolf = 0.28 - 0.08 * progress
        player = 0.12 + 0.18 * progress
        aggression = 0.25 - 0.10 * progress
        strings = 0.085

    # IV: DESPERATE DEFIANCE
    elif bar < 64:

        wolf = 0.34
        player = 0.28
        aggression = 0.38
        strings = 0.11

        # Aggression begins breaking down.
        if bar >= 56:

            wolf *= 0.75
            aggression *= 0.65

    # V: THE COWARD BENEATH
    elif bar < 80:

        chord = TRANSITION[index]

        progress = (bar - 64) / 15

        wolf = 0.18 * (1 - progress)
        player = 0.34
        restored = 0.14 * progress
        aggression = 0.18 * (1 - progress)
        strings = 0.065

    # VI: REMEMBERING THE PACK
    elif bar < 96:

        chord = PURIFIED[index]

        progress = (bar - 80) / 15

        player = 0.28
        restored = 0.14 + 0.12 * progress
        strings = 0.055

    # VII: THE LAST HOWL
    else:

        chord = PURIFIED[index]

        progress = (bar - 96) / 15

        player = 0.25 * (1 - 0.65 * progress)
        restored = 0.27 * (1 - 0.45 * progress)
        strings = 0.085


    # ==============================================
    # SHARED HARMONIC FOUNDATION
    # ==============================================

    for i, pitch in enumerate(chord):

        note(
            bar, 0, pitch, 4.1,
            "pad", 0.030,
            [-0.65, -0.20, 0.20, 0.65][i]
        )

    for i, pitch in enumerate(chord[1:]):

        note(
            bar, 0, pitch, 3.9,
            "strings", strings,
            [-0.45, 0, 0.45][i]
        )


    # ==============================================
    # THE CORRUPTED WOLF'S VOICE
    # ==============================================


    # The Wolf never loses its physical power.
    if bar < 80:

        melody = WOLF[index]

        if bar >= 64 and bar % 2 == 0:
            melody = RESTORED[index]

    else:

        melody = RESTORED[index]

    alpha_power = 0.52

    if 16 <= bar < 32:
        alpha_power = 0.60

    if 48 <= bar < 64:
        alpha_power = 0.64

    # Main cello-like melody.
    phrase(
        bar, melody, alpha_power,
        "alpha_strings", -0.15,
        transpose=-12
    )

    # Deep orchestral foundation.
    phrase(
        bar, melody, alpha_power * 0.65,
        "alpha_strings", 0.20,
        transpose=-24
    )

    # Upper harmonic reinforcement.
    phrase(
        bar, melody, alpha_power * 0.055,
        "strings", 0.30
    )

    # ==============================================
    # DRAMATIC ATTACKS
    # ==============================================

    aggression = max(aggression, 0.32)

    if aggression > 0:

        if bar < 32:

            strikes = (
                [(0, 1.0), (2.5, 0.70)]
                if bar % 2 == 0
                else [(0, 0.85)]
            )

        elif bar < 48:

            strikes = [(0, 0.70)]

        elif bar < 56:

            strikes = [
                (0, 1.0),
                (1.5, 0.60),
                (3, 0.85)
            ]

        elif bar < 64:

            strikes = (
                [(0, 1.0), (2, 0.65)]
                if bar % 2 == 0
                else []
            )

        else:

            strikes = (
                [(0, 1.0), (2.5, 0.65)]
                if bar % 2 == 0
                else [(0, 0.80)]
            )

        for offset, strength in strikes:

            impact(
                bar, offset,
                aggression * strength * 1.35
            )

            # Short orchestral chord accents.
            for pitch in chord[1:]:

                note(
                    bar, offset, pitch,
                    0.65, "strings",
                    aggression * 0.22
                )

        note(
            bar, 0, chord[0] - 12,
            3.8, "bass",
            aggression * 0.22
        )


    # ==============================================
    # THE PLAYER'S COURAGE
    # ==============================================

    if player > 0:

        melody = PLAYER[index]

        # The player's melody follows the
        # restored major harmony near the end.
        if bar >= 80:

            melody = [
                (
                    offset,
                    pitch + (
                        1 if pitch % 12 in [5, 10]
                        else 0
                    ),
                    length
                )
                for offset, pitch, length in melody
            ]

        # Early exchanges leave room for the Wolf.
        if 32 <= bar < 40 and bar % 2 == 0:
            melody = melody[-1:]

        if bar >= 108:
            melody = melody[:2]

        phrase(
            bar, melody, player * 0.80,
            "flute", 0.30
        )


    # ==============================================
    # THE WOLF REMEMBERS ITS TRUE SELF
    # ==============================================

    if restored > 0:

        melody = RESTORED[index]

        if bar >= 108:
            melody = melody[:2]

        phrase(
            bar, melody, restored * 0.75,
            "flute", -0.30
        )

        # Warm reinforcement without aggression.
        phrase(
            bar, melody, restored * 0.12,
            "strings", -0.10,
            transpose=-12
        )


    # ==============================================
    # THE FINAL MOMENT
    # ==============================================

    if bar == 111:

        # Both voices resolve toward D major.
        note(
            bar, 2, 74, 1.8,
            "flute", 0.14, 0.30
        )

        note(
            bar, 2, 66, 1.8,
            "flute", 0.12, -0.30
        )

        note(
            bar, 2, 50, 1.9,
            "strings", 0.045
        )


music.ambience()
music.export("/tmp/ww-boss-wolf.wav")

print("Composition: The Final Howl")
print("Arrangement: The False Alpha")
print("Original boss soundtrack completed.")
