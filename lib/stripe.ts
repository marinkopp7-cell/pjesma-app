import Stripe from "stripe";
export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
export const PRICE_CENTS = Number(process.env.SONG_PRICE_CENTS || 1990);
export const APP_URL = process.env.APP_URL || "http://localhost:3000";
