const MAX_POSTGRES_INTEGER = 2_147_483_647;

// Number() would also accept "1e1" and "0x1".
export const isPositiveInteger = (value) => /^[1-9]\d*$/.test(value);

// Postgres throws on anything bigger.
export const fitsInteger = (value) => Number(value) <= MAX_POSTGRES_INTEGER;
