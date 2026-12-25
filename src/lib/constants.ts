export const MAX_MEDIA_ITEMS = 10;

/** The day we got together (YYYY-MM-DD). The days counter and anniversary countdown use it. */
export const ANNIVERSARY = "2026-07-24";

export const MAX_VOICE_SECONDS = 120;
export const MAX_VOICE_BYTES = 3 * 1024 * 1024;
/**
 * When she lands back in the UK: 21 January 2027, 11:40 UK time (UTC+0 in January).
 * While this is ahead, the home page counts down to it instead of the anniversary. Set to null to stop.
 */
export const REUNION: string | null = "2027-01-21T11:40:00Z";