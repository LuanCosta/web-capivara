import { History } from "lucide-react";
import { timelineDate, type TimelineEvent } from "@/lib/news-timeline";

export function NewsTimeline({ events }: { events?: TimelineEvent[] }) {
  if (!events?.length) return null;
  return (
    <section
      id="linha-do-tempo"
      className="news-timeline"
      aria-labelledby="timeline-title"
      tabIndex={-1}
    >
      <h2 id="timeline-title">
        <History aria-hidden="true" size={23} />
        Linha do tempo
      </h2>
      <ol role="list">
        {events.map((event, index) => {
          const date = timelineDate(event.time);
          return (
            <li key={`${event.position}-${index}`}>
              {event.time &&
                (date ? (
                  <time dateTime={date.iso}>{date.label}</time>
                ) : (
                  <span>{event.time}</span>
                ))}
              <div>
                {event.title && <h3>{event.title}</h3>}
                {event.description && <p>{event.description}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
