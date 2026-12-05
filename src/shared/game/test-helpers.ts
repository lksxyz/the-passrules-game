import { integer, type Arbitrary } from 'fast-check';

const START = Date.UTC(2020, 0, 1);
const END = Date.UTC(2030, 11, 31);
const DAY_MS = 86_400_000;

export const dateArbitrary: Arbitrary<string> = integer({
  min: 0,
  max: Math.floor((END - START) / DAY_MS),
}).map((offset) =>
  new Date(START + offset * DAY_MS).toISOString().slice(0, 10)
);
