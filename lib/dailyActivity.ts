import type { ToolActivity } from './workoutHistory'

export function dailyHyroxActivity(
  dateKey: string,
  hasDatedPage: boolean,
  format: string
): ToolActivity {
  return {
    tool: 'hyrox-wod',
    title: 'HYROX WOD of the day',
    summary: `${format} · ${dateKey}`,
    href: hasDatedPage ? `/hyrox-wod/${dateKey}` : '/hyrox-wod',
    key: `hyrox-wod:${dateKey}`,
  }
}

export function dailyKettlebellActivity(
  dateKey: string,
  hasDatedPage: boolean,
  name: string
): ToolActivity {
  return {
    tool: 'kettlebell-wod',
    title: name,
    summary: `Kettlebell complex of the day · ${dateKey}`,
    href: hasDatedPage ? `/kettlebell-wod/${dateKey}` : '/kettlebell-wod',
    key: `kettlebell-wod:${dateKey}`,
  }
}
