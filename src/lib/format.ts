export const aed = (n: number) => `AED ${Math.round(n).toLocaleString('en-US')}`;
export const aedM = (n: number) => `AED ${(n / 1e6).toFixed(3)}M`;
export const num = (n: number) => n.toLocaleString('en-US');
export const sqft = (a: number, b: number) => `${num(a)}–${num(b)} sq ft`;
export const GOLDEN_VISA_THRESHOLD = 2_000_000;
export const USD_PEG = 3.6725;
