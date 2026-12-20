import assert from "node:assert/strict";
import { test } from "node:test";
import type { VCalendar } from "node-ical";

import { getCalendarColor, getCalendarColorFromIcs, normalizeColor } from "../lib/get-calendar-color.js";

test("No vcalendar returns undefined", () => {
  assert.strictEqual(getCalendarColor(undefined), undefined);
});

test("Vcalendar without color returns undefined", () => {
  const vcalendar: VCalendar = { type: "VCALENDAR", "WR-CALNAME": "Test" };
  assert.strictEqual(getCalendarColor(vcalendar), undefined);
});

test("X-APPLE-CALENDAR-COLOR is preferred over COLOR", () => {
  const vcalendar = { type: "VCALENDAR", "APPLE-CALENDAR-COLOR": "#FF2968", color: "turquoise" } as VCalendar;
  assert.strictEqual(getCalendarColor(vcalendar), "#ff2968");
});

test("RFC 7986 COLOR with a CSS color name is converted to hex", () => {
  const vcalendar = { type: "VCALENDAR", color: "Turquoise" } as VCalendar;
  assert.strictEqual(getCalendarColor(vcalendar), "#40e0d0");
});

test("Invalid color falls through to the next property", () => {
  const vcalendar = { type: "VCALENDAR", "APPLE-CALENDAR-COLOR": "nope", "OUTLOOK-COLOR": "#123456" } as VCalendar;
  assert.strictEqual(getCalendarColor(vcalendar), "#123456");
});

test("Hex colors are normalized to #rrggbb", () => {
  assert.strictEqual(normalizeColor("#ABC"), "#aabbcc");
  assert.strictEqual(normalizeColor("ff2968"), "#ff2968");
  assert.strictEqual(normalizeColor("#FF2968FF"), "#ff2968");
  assert.strictEqual(normalizeColor({ params: { VALUE: "TEXT" }, val: "#0E61B9" }), "#0e61b9");
});

test("Unknown values return undefined", () => {
  assert.strictEqual(normalizeColor("rgb(1, 2, 3)"), undefined);
  assert.strictEqual(normalizeColor("#12345"), undefined);
  assert.strictEqual(normalizeColor(42), undefined);
});

test("Color is read from the VCALENDAR header of raw ics content", () => {
  const ics: string = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:test",
    "X-APPLE-CALENDAR-COLOR:#0E61B9FF",
    "BEGIN:VEVENT",
    "UID:1",
    "DTSTART:20991016T100000Z",
    "SUMMARY:Event",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  assert.strictEqual(getCalendarColorFromIcs(ics), "#0e61b9");
});

test("Raw ics content without color returns undefined", () => {
  const ics: string = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:test", "END:VCALENDAR"].join("\r\n");
  assert.strictEqual(getCalendarColorFromIcs(ics), undefined);
});

test("Content that is not ics returns undefined", () => {
  assert.strictEqual(getCalendarColorFromIcs("<html>Not found</html>"), undefined);
});
