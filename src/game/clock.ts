import { useEffect, useState } from 'react';

type DayPeriod = 'night' | 'dawn' | 'day' | 'dusk' | 'evening';

interface ClockState {
  now: Date;
  hourFloat: number;
  time24: string;
  prevMinute24: string;
  dateNumeric: string;
  dateShort: string;
  dateLong: string;
  dateTandem: string;
  dateWeekdayShort: string;
  dayPeriod: DayPeriod;
  isLightOutside: boolean;
  weatherLabel: string;
  windowSummary: string;
}

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function getDayPeriod(hourFloat: number): DayPeriod {
  if (hourFloat >= 20 || hourFloat < 5.5) return 'night';
  if (hourFloat >= 5.5 && hourFloat < 8) return 'dawn';
  if (hourFloat >= 8 && hourFloat < 16.5) return 'day';
  if (hourFloat >= 16.5 && hourFloat < 18.75) return 'dusk';
  return 'evening';
}

export function getClockState(date = new Date()): ClockState {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hourFloat = hours + minutes / 60;

  const prev = new Date(date.getTime() - 60_000);
  const time24 = `${pad2(hours)}:${pad2(minutes)}`;
  const prevMinute24 = `${pad2(prev.getHours())}:${pad2(prev.getMinutes())}`;

  const d = date.getDate();
  const mIdx = date.getMonth();
  const y = date.getFullYear();
  const wShort = WEEKDAYS_SHORT[date.getDay()];

  const dayPeriod = getDayPeriod(hourFloat);
  const isLightOutside = dayPeriod === 'dawn' || dayPeriod === 'day' || dayPeriod === 'dusk';

  let weatherLabel = 'Mostly cloudy';
  let windowSummary = `Cold daylight coming through the window. ${MONTHS_LONG[mIdx]} ${d}, ${y} — ${time24}, and the whole street looks half-asleep.`;

  if (dayPeriod === 'night') {
    weatherLabel = 'Clear night';
    windowSummary = `It's pitch-dark outside the window right now (${time24}). Only streetlights and my monitors keeping the room awake.`;
  } else if (dayPeriod === 'dawn') {
    weatherLabel = 'Early dawn';
    windowSummary = `Pale dawn light barely sneaking through the window (${time24}). Way too early to be functioning properly.`;
  } else if (dayPeriod === 'dusk') {
    weatherLabel = 'Dusk';
    windowSummary = `Warm sunset fading fast outside the window (${time24}). Won't be long before it's completely dark.`;
  } else if (dayPeriod === 'evening') {
    weatherLabel = 'Nightfall';
    windowSummary = `Already dark outside the window (${time24}). Good thing the room is cozy and the monitors are bright.`;
  }

  return {
    now: date,
    hourFloat,
    time24,
    prevMinute24,
    dateNumeric: `${pad2(d)}.${pad2(mIdx + 1)}.${y}`,
    dateShort: `${MONTHS_SHORT[mIdx]} ${d}, ${y}`,
    dateLong: `${MONTHS_LONG[mIdx]} ${d}, ${y}`,
    dateTandem: `Active ${d}. ${MONTHS_SHORT[mIdx]} ${y}`,
    dateWeekdayShort: `${wShort}, ${d}. ${MONTHS_SHORT[mIdx]} ${y}`,
    dayPeriod,
    isLightOutside,
    weatherLabel,
    windowSummary,
  };
}

export function useSystemClock(): ClockState {
  const [clock, setClock] = useState<ClockState>(() => getClockState());

  useEffect(() => {
    const sync = () => setClock(getClockState());
    const interval = window.setInterval(sync, 15_000);
    return () => window.clearInterval(interval);
  }, []);

  return clock;
}
