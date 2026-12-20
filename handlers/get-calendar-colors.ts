import type { App } from "homey";

import { getCalendarColorFromIcs } from "../lib/get-calendar-color.js";

import type { IcalSettingEntry } from "../types/IcalCalendar.type";
import { getIcsContent } from "./get-filtered-ics-content.js";

/**
 * Retrieves the calendar color from the ics feed of each calendar.
 * Returns a map of calendar name to '#rrggbb'. Calendars without a color (or that failed) are left out
 */
export const getCalendarColors = async (app: App, calendars: IcalSettingEntry[]): Promise<Record<string, string>> => {
  const colors: Record<string, string> = {};

  await Promise.all(
    calendars.map(async ({ name, uri }: IcalSettingEntry) => {
      if (!name || !uri) {
        return;
      }

      const url: string = uri.replace(/webcal:\/\//gi, "https://");
      if (!/^https?:\/\/.+/i.test(url)) {
        app.log(`[WARN] getCalendarColors: Uri for calendar '${name}' is invalid. Skipping...`);
        return;
      }

      try {
        const color: string | undefined = getCalendarColorFromIcs(await getIcsContent(app, url));
        if (color) {
          colors[name] = color;
          app.log(`getCalendarColors: Calendar color '${color}' retrieved for calendar '${name}'`);
        }
      } catch (error) {
        app.error(`[ERROR] getCalendarColors: Failed to get calendar color for calendar '${name}' ->`, error);
      }
    })
  );

  return colors;
};
