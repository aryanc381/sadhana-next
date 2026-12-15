export function ReviewLabel({ title }: { title: string }) {
  const dot = title === "Mistakes" ? "bg-red-400" : "bg-emerald-400"
  return (
    <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {title}
    </h3>
  )
}
