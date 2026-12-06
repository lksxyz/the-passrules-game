# Daily posts are scheduled, puzzles stay date-seeded

Puzzle content already regenerates from the UTC date with no stored state, so the only recurring manual work was submitting a Reddit post. A scheduler task in `devvit.json` now creates one post per game day at 00:00 UTC, and post data records the post's game day. The server serves the puzzle for that game day, so older posts stay on their own challenge instead of showing the newest one.

Posts are deduplicated with a Redis key and a short lock, so install triggers, the moderator menu, and at-least-once scheduler delivery cannot create two posts for the same day. Solving an older post records its per-day progress but never advances the difficulty streak; streaks only move on the current UTC day. The alternative, an evergreen post that always shows today's puzzle, was rejected because threads would mix different days' discussions under one title.
