# Passrules

Daily password-rule puzzle for Reddit. Players see ten example passwords and infer the hidden rules that separate the passing ones from the failing ones.

## Language

**Rule**:
A hidden condition that a password must satisfy. Each challenge has three, four, or five of them depending on difficulty.
_Avoid_: criterion, requirement, password rule

**Game Day**:
The `YYYY-MM-DD` label that selects one day's three challenges. The same label always describes the same puzzles.
_Avoid_: seed, date key

**Candidate**:
A password from the fixed pool used to judge rule feasibility and to draw the daily samples.
_Avoid_: example, option

**Daily Samples**:
The ten passwords shown for one challenge: five that pass and five that fail.
_Avoid_: password list, challenge set

**Pass**:
A password that satisfies every rule for the day.
_Avoid_: correct, valid

**Fail**:
A password that violates at least one rule for the day.
_Avoid_: incorrect, invalid

**Rule Feasibility**:
A rule is feasible when at least one candidate passes it and at least one candidate fails it.
_Avoid_: validity, coverage

**Rule Card**:
One candidate rule shown to the player. The day's cards mix active rules with decoys.
_Avoid_: option, choice

**Decoy**:
A card whose rule is not active for the day and is contradicted by at least one passing sample.
_Avoid_: trap, fake

**Guess**:
A submitted selection of rule cards. A wrong guess increases the day's wrong-guess score.
_Avoid_: answer, attempt

**Difficulty**:
One of the three daily challenges: Easy with three rules, Medium with four, or Hard with five. Progress and streaks are tracked per difficulty.
_Avoid_: mode, level

**Difficulty Tier**:
The internal grouping of a rule as easy, medium, or hard. Each day mixes the three levels; the level is never shown to players.
_Avoid_: level, difficulty

**Result Card**:
The end-state panel that reports the outcome, attempt strip, stats, rules, and next actions.
_Avoid_: summary modal, end screen

**Attempt Strip**:
A compact visual summary of the day's wrong guesses that ends with the solved marker.
_Avoid_: score bar, progress bar

**Streak**:
Consecutive UTC days on which the player solved a given difficulty. Each difficulty keeps its own streak; a missed day resets the current streak and the best is kept.
_Avoid_: login streak, play streak

**Solved Count**:
The total number of UTC days on which the player has solved a given difficulty.
_Avoid_: games played, wins
