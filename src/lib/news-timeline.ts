export type TimelineEvent = {
  position: number;
  time: string;
  title: string;
  description: string;
};

const clean = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

export function newsTimeline(input: unknown): TimelineEvent[] {
  if (!Array.isArray(input)) return [];
  const events: TimelineEvent[] = [];
  input.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") return;
    const title = clean(entry.title);
    const description = clean(entry.description);
    if (!title && !description) return;
    const position =
      typeof entry.position === "number"
        ? entry.position
        : Number(clean(entry.position));
    events.push({
      position:
        Number.isSafeInteger(position) && position > 0 ? position : index + 1,
      time: clean(entry.time),
      title,
      description: title === description ? "" : description,
    });
  });
  // The editor can also supply periods such as "Março de 2026", so keep the editorial order.
  return events.sort((a, b) => a.position - b.position);
}

const shortMonth = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

export function timelineDate(time: string) {
  const local = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(time);
  const iso = local
    ? `${local[3]}-${local[2].padStart(2, "0")}-${local[1].padStart(2, "0")}`
    : time;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
  const day = new Date(iso + "T00:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== iso)
    return;
  return {
    iso,
    label: `${iso.slice(8)} ${shortMonth.format(day).replace(".", "")} ${iso.slice(0, 4)}`,
  };
}
