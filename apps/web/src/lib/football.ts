/** The shape of the ball, shared by the 2D loading animation and the 3D model. */

/** Widest point as a share of length, from a regulation ball. */
const FATNESS = 0.6;
const STRIPE = { from: 0.52, to: 0.64 };

export const LEATHER = "#8f4726";
export const CHALK = "#eef3ea";

export const LACES = { reach: 0.3, count: 8 };

/** Radius at a point along the ball, where -1 and 1 are the tips. */
export const footballRadius = (along: number) => FATNESS * (1 - along * along) ** 0.82;

export const isStripe = (along: number) => Math.abs(along) > STRIPE.from && Math.abs(along) < STRIPE.to;
