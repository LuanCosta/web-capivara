"use client";

import { useState } from "react";

export function NewsPhoto({
  src,
  priority = false,
}: {
  src?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <div className="story-photo" aria-hidden="true">
      {src && src !== failed && (
        <img
          src={src}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setFailed(src)}
        />
      )}
    </div>
  );
}
