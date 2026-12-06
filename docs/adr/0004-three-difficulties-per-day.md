# Three challenges per UTC day

A single daily puzzle forces one difficulty on every player. We now generate three challenges per UTC day — Easy with three rules, Medium with four, and Hard with five — each with its own progress, attempts, and streak. The alternative, one puzzle with a player-selected difficulty, would split the leaderboard and hide most content from each player. Consequence: the daily payload is three times larger, Redis state and stats are keyed by difficulty, and reset must clear all three.
