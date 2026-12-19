const DAILY_CALL_CAP = 500;

let dailyCount = 0;
let currentDay = new Date().toISOString().slice(0, 10);

export function resetDailyCap() {
  dailyCount = 0;
  currentDay = new Date().toISOString().slice(0, 10);
}

export function incrementDailyCount() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDay) {
    dailyCount = 0;
    currentDay = today;
  }
  dailyCount += 1;
}

export function isDailyCapReached() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDay) {
    dailyCount = 0;
    currentDay = today;
  }
  return dailyCount >= DAILY_CALL_CAP;
}