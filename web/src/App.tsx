import { AuditChecklistSection } from "@/components/audit-checklist-section"
import { ChatSheet } from "@/components/chat-sheet"
import { ReportDashboard } from "@/components/report-dashboard"
import { ScrollToTop } from "@/components/scroll-to-top"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="bg-primary text-primary-foreground focus:ring-ring sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:ring-2"
      >
        К содержанию
      </a>
      <ReportDashboard />
      <AuditChecklistSection />
      <footer className="text-muted-foreground mx-auto flex max-w-[min(1280px,100%-1.5rem)] flex-col items-center gap-2 px-3 pb-28 pt-4 text-center text-xs sm:px-6">
        <Separator className="max-w-md" />
        <p>Тестовое LENIVINS.AI · Product Builder · NovaSkill демо-отчёт</p>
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
        <p>
          <a
            href="#audit"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Чек-лист аудита
          </a>
          {" · "}
          <Dialog>
            <DialogTrigger
              render={
                <button
                  type="button"
                  className="text-primary cursor-pointer font-medium underline-offset-4 hover:underline"
                />
              }
            >
              Политика конфиденциальности
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Конфиденциальность</DialogTitle>
                <DialogDescription>
                  Демо-лендинг для тестового задания. Сайт не собирает персональные
                  данные через формы. Чат-бот в Telegram обрабатывает только сообщения,
                  которые вы ему отправляете, по правилам Telegram. Аналитика
                  (Метрика / GA) может быть подключена на продакшене по согласованию.
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </p>
        <p className="text-muted-foreground/80">© 2024 NovaSkill · демо-данные</p>
      </footer>
      <ScrollToTop />
      <ChatSheet />
    </>
  )
}