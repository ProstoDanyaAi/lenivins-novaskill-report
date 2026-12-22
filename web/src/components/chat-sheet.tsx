import { SendIcon } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const REPLIES: { keys: string[]; text: string }[] = [
  {
    keys: ["штат", "людей", "менедж"],
    text: "~48 полезных часов в сутки ÷ 7 ч ≈ 7 на смене. Штат 5/2 — ~10, с резервом и пиками — 12–14.",
  },
  {
    keys: ["аутсорс", "переход", "сво"],
    text: "Рекомендация — гибрид: своё ядро на вечер и эфиры, аутсорс на пики. Медиана касания — 8 ч 40 мин.",
  },
  {
    keys: ["воронк", "конвер"],
    text: "Из 100 горячих 43 оплачивают за 14 дней, из 100 тёплых — 7.",
  },
  {
    keys: ["бот", "telegram"],
    text: "Telegram: t.me/iloyoubotBot — /start или «штат».",
  },
]

type Msg = { role: "bot" | "user"; text: string }

export function ChatSheet() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [log, setLog] = useState<Msg[]>([
    { role: "bot", text: "Привет! Спроси про штат, воронку, аутсорс или Telegram-бот." },
  ])

  function send(e: React.FormEvent) {
    e.preventDefault()
    const q = input.trim()
    if (!q) return
    setInput("")
    const lower = q.toLowerCase()
    const hit = REPLIES.find((r) => r.keys.some((k) => lower.includes(k)))
    setLog((prev) => [
      ...prev,
      { role: "user", text: q },
      {
        role: "bot",
        text: hit?.text ?? "Попробуйте: «сколько штата», «воронка», «аутсорс», «telegram».",
      },
    ])
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="fixed bottom-4 right-4 z-50"
        render={<Button size="lg" />}
      >
        Чат-бот
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-border border-b px-4 py-3">
          <SheetTitle>NovaSkill · ассистент</SheetTitle>
          <SheetDescription>Короткие ответы по отчёту</SheetDescription>
        </SheetHeader>
        <ScrollArea className="min-h-0 flex-1 px-4 py-3">
          <div className="flex flex-col gap-2 pb-2">
            {log.map((m, i) => (
              <ChatBubble key={`${i}-${m.text.slice(0, 12)}`} role={m.role} text={m.text} />
            ))}
          </div>
        </ScrollArea>
        <form onSubmit={send} className="border-border flex shrink-0 gap-2 border-t p-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ваш вопрос…"
            className="min-w-0 flex-1"
          />
          <Button type="submit" size="icon" aria-label="Отправить">
            <SendIcon data-icon="inline-start" />
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function ChatBubble({ role, text }: { role: "bot" | "user"; text: string }) {
  return (
    <motion.p
      className={cn(
        "max-w-[92%] rounded-2xl px-3 py-2 text-sm leading-snug",
        role === "user"
          ? "bg-primary text-primary-foreground self-end"
          : "bg-muted text-foreground self-start",
      )}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {text}
    </motion.p>
  )
}