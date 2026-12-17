export function ProgressSegments({ states, current }: { states: Array<"done" | "skipped" | "todo">; current?: number }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={`${states.filter((s) => s !== "todo").length} of ${states.length} prompts answered`}>
      {states.map((s, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-colors ${
            s === "done" ? "bg-lime" : s === "skipped" ? "bg-faint" : i === current ? "bg-fg/60" : "bg-line"
          }`}
        />
      ))}
    </div>
  );
}
