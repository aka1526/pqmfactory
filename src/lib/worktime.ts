/** Shared working-time rules: day shift 08:00-17:00, lunch 12:00-13:00, evening rest 17:00-20:00. */

export const LUNCH_START_MIN = 12 * 60;
export const LUNCH_END_MIN = 13 * 60;
export const EVENING_START_MIN = 17 * 60;
export const EVENING_END_MIN = 20 * 60;

/** Minutes since midnight, with seconds as a fraction. */
export const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;

/** The whole plant stops for lunch between 12:00 and 13:00. */
export const isLunchBreak = (d: Date) => {
  const m = minutesOfDay(d);
  return m >= LUNCH_START_MIN && m < LUNCH_END_MIN;
};

/** The evening rest between the day and the night shift, 17:00-20:00. */
export const isEveningBreak = (d: Date) => {
  const m = minutesOfDay(d);
  return m >= EVENING_START_MIN && m < EVENING_END_MIN;
};

/** The whole plant rests: lunch 12:00-13:00 and the evening break 17:00-20:00. */
export const isPlantBreak = (d: Date) => isLunchBreak(d) || isEveningBreak(d);
