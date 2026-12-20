import type Homey from "homey";

import { getCalendarColors } from "./handlers/get-calendar-colors.js";

import type { IcalSettingEntry } from "./types/IcalCalendar.type";

type Req = {
  homey: Homey.App["homey"];
  body: { calendars?: IcalSettingEntry[] };
};

module.exports = {
  async getCalendarColors({ homey, body }: Req): Promise<Record<string, string>> {
    const calendars: IcalSettingEntry[] = Array.isArray(body?.calendars) ? body.calendars : [];
    return getCalendarColors(homey.app, calendars);
  }
};
