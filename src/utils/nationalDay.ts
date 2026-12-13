/**
 * `?nd-test` in the address moves the day to 15 s after the page loads (or `?nd-test=45` for 45 s), to rehearse
 * the countdown running out and the celebration.
 */
const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const rehearsal = params?.has('nd-test') ?? false;
const rehearsalSeconds = Number(params?.get('nd-test')) || 15;

/**
 * Midnight in Bhutan (BTT, UTC+6) that begins the 119th National Day: 17 December, the anniversary of the coronation
 * of the first King in 1907. Fixed to Bhutan time, so every visitor, wherever they are, celebrates the same moment.
 */
export const NATIONAL_DAY = rehearsal ? Date.now() + rehearsalSeconds * 1000 : Date.UTC(2026, 11, 16, 18, 0, 0);

/** The screen comes down when the day is over in Bhutan, so the portfolio opens on the hero again. */
const SEASON_END = rehearsal ? Infinity : Date.UTC(2026, 11, 17, 18, 0, 0);

export const isNationalDaySeason = () => Date.now() < SEASON_END;
