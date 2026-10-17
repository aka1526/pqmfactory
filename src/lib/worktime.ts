/** Shared working-time rules: the day shift runs 08:00-17:00 with a 12:00-13:00 lunch break. */

export const LUNCH_START_MIN = 12 * 60;
export const LUNCH_END_MIN = 13 * 60;

/** Minutes since midnight, with seconds as a fraction. */
export const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;

/** The whole plant stops for lunch between 12:00 and 13:00. */
export const isLunchBreak = (d: Date) => {
  const m = minutesOfDay(d);
  return m >= LUNCH_START_MIN && m < LUNCH_END_MIN;
};
