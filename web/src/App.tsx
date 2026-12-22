import { ChatSheet } from "@/components/chat-sheet"
import { ReportDashboard } from "@/components/report-dashboard"
import { Separator } from "@/components/ui/separator"

export default function App() {
  return (
    <>
      <ReportDashboard />
      <footer className="text-muted-foreground mx-auto flex max-w-[min(1280px,100%-1.5rem)] flex-col items-center gap-2 px-3 pb-28 pt-4 text-center text-xs sm:px-6">
        <Separator className="max-w-md" />
        <p>Тестовое LENIVINS.AI · Product Builder</p>
        <p>
          Telegram:{" "}
          <a
            href="https://t.me/iloyoubotBot"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            @iloyoubotBot
          </a>
          {" · "}
          <a
            href="https://t.me/prosto_danya_ru"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            автор
          </a>
        </p>
      </footer>
      <ChatSheet />
    </>
  )
}