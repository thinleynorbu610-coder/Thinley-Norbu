/**
 * `?nd-test` in the address moves the day to 15 s after the page loads (or `?nd-test=45` for 45 s), to rehearse
 * the countdown running out and the celebration.
 */
const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const rehearsal = params?.has('nd-test') ?? false;
const rehearsalSeconds = Number(params?.get('nd-test')) || 15;

/**
 * Local midnight that begins Bhutan's 119th National Day (the visitor's own time zone): 17 December, the anniversary
 * of the coronation of the first King in 1907.
 */
export const NATIONAL_DAY = rehearsal ? Date.now() + rehearsalSeconds * 1000 : new Date(2026, 11, 17).getTime();

/** The screen comes down once the day is over, so the portfolio opens on the hero again. */
const SEASON_END = rehearsal ? Infinity : new Date(2026, 11, 18).getTime();

export const isNationalDaySeason = () => Date.now() < SEASON_END;
