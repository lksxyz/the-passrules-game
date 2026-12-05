# Date-seeded generation instead of `Math.random`

Every puzzle must be reproducible from its date alone: the same `YYYY-MM-DD` always yields the same rules and samples, with no stored state. We hash the date with FNV-1a and drive a mulberry32 stream, using separate salted streams for rules and samples. `Math.random` was rejected because it cannot be replayed; a library PRNG was rejected by the no-external-runtime-library constraint. Consequence: changing the hash, the PRNG, or the salt changes every past and future puzzle, so treat it as a versioned format.
