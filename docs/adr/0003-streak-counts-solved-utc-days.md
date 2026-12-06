# Streaks count consecutive solved UTC days

Daily games need a retention signal that is simple and honest. We count consecutive UTC days on which the player solved a given difficulty: each difficulty keeps its own streak, a missed day resets the current streak, the best streak is retained, and merely opening or failing the day does not extend it. Attempt-based streaks were rejected because they reward showing up without solving and make the score harder to explain. Consequence: changing the definition invalidates existing player streaks, so future changes need a migration or a new stat.
