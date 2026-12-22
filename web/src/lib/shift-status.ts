export type ShiftLoadStatus = "deficit" | "balance" | "reserve"

export function shiftStatusBadgeClass(status: ShiftLoadStatus): string {
  switch (status) {
    case "balance":
      return "border-emerald-400/55 bg-emerald-500/20 text-emerald-100"
    case "reserve":
      return "border-violet-400/55 bg-violet-500/20 text-violet-100"
    default:
      return ""
  }
}

export function shiftStatusProgressClass(status: ShiftLoadStatus): string {
  switch (status) {
    case "balance":
      return "[&_[data-slot=progress-indicator]]:bg-emerald-400"
    case "reserve":
      return "[&_[data-slot=progress-indicator]]:bg-violet-400"
    case "deficit":
      return "[&_[data-slot=progress-indicator]]:bg-destructive"
  }
}

export function shiftStatusAccentClass(status: ShiftLoadStatus): string {
  switch (status) {
    case "balance":
      return "text-emerald-300"
    case "reserve":
      return "text-violet-300"
    case "deficit":
      return "text-destructive"
  }
}