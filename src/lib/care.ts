import { Plant } from '@/data/types';

const DAY_MS = 24 * 60 * 60 * 1000;

export type DueStatus = 'overdue' | 'today' | 'upcoming' | 'done';

export interface CareStatus {
  status: DueStatus;
  /** whole days overdue (>0) or until due (<0); 0 = due today */
  daysDelta: number;
  nextDue: Date;
  /** true when we anchored the schedule to journal/acquired date, not a logged watering */
  estimated: boolean;
  /** verb shown to the user, mode-aware */
  actionLabel: string;
  /** one-line schedule summary, e.g. "Bottom-water · every 12 days" */
  scheduleLabel: string;
}

function startOfDay(d: Date): number {
  return Math.floor(d.getTime() / DAY_MS);
}

function parseISO(s: string): Date {
  return new Date(s + (s.length <= 10 ? 'T12:00:00' : ''));
}

/** The verb for a plant's watering task, aware of soil vs water-rooting. */
export function actionVerb(plant: Plant): string {
  return plant.care.careMode === 'water-rooting' ? 'Refresh water' : 'Water';
}

function latestJournalDate(plant: Plant): string | null {
  if (!plant.journal.length) return null;
  return plant.journal.reduce((max, e) => (e.date > max ? e.date : max), plant.journal[0].date);
}

/** Compute the current care status for a plant relative to `now`. */
export function careStatus(plant: Plant, now: Date = new Date()): CareStatus {
  const anchorISO = plant.care.lastWatered ?? latestJournalDate(plant) ?? plant.acquiredDate;
  const estimated = plant.care.lastWatered == null;
  const anchor = parseISO(anchorISO);
  const nextDue = new Date(anchor.getTime() + plant.care.wateringIntervalDays * DAY_MS);

  const delta = startOfDay(now) - startOfDay(nextDue); // >0 overdue
  let status: DueStatus;
  if (delta > 0) status = 'overdue';
  else if (delta === 0) status = 'today';
  else status = 'upcoming';

  const verb = actionVerb(plant);
  const scheduleLabel = `${plant.care.wateringMethod} · every ${plant.care.wateringIntervalDays} days`;

  return { status, daysDelta: delta, nextDue, estimated, actionLabel: verb, scheduleLabel };
}

/** Was the plant's watering already logged today? */
export function wateredToday(plant: Plant, now: Date = new Date()): boolean {
  if (!plant.care.lastWatered) return false;
  return startOfDay(parseISO(plant.care.lastWatered)) === startOfDay(now);
}

export interface TodayBuckets {
  overdue: Plant[];
  due: Plant[]; // due today (or estimated-due)
  done: Plant[]; // watered today
  upcomingCount: number;
}

/** Group the whole collection into the Today screen's buckets. */
export function bucketToday(plants: Plant[], now: Date = new Date()): TodayBuckets {
  const overdue: Plant[] = [];
  const due: Plant[] = [];
  const done: Plant[] = [];
  let upcomingCount = 0;

  for (const p of plants) {
    if (wateredToday(p, now)) {
      done.push(p);
      continue;
    }
    const cs = careStatus(p, now);
    if (cs.status === 'overdue') overdue.push(p);
    else if (cs.status === 'today') due.push(p);
    else upcomingCount++;
  }

  // most overdue first
  overdue.sort((a, b) => careStatus(b, now).daysDelta - careStatus(a, now).daysDelta);
  return { overdue, due, done, upcomingCount };
}

export function formatDelta(cs: CareStatus): string {
  if (cs.status === 'overdue') return `${cs.daysDelta} day${cs.daysDelta === 1 ? '' : 's'} overdue`;
  if (cs.status === 'today') return 'due today';
  const n = -cs.daysDelta;
  return `in ${n} day${n === 1 ? '' : 's'}`;
}
