/** One decimal with a plus or minus sign, and no sign on 0.0. */
const signedFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

const signedHundredthsFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
});

export const signedHundredths = (value: number) => signedHundredthsFormat.format(value);

export const signed = (value: number) => signedFormat.format(value);

export const count = (value: number) => value.toLocaleString("en-US");
