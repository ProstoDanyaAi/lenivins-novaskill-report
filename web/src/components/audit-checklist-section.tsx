import { CheckCircle2Icon, CircleSlashIcon, ClockIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AUDIT_SOURCE,
  auditChecklist,
  auditStats,
  type AuditStatus,
} from "@/data/audit-checklist"

const statusMeta: Record<
  AuditStatus,
  { label: string; icon: typeof CheckCircle2Icon; badge: string }
> = {
  done: {
    label: "Выполнено",
    icon: CheckCircle2Icon,
    badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
  },
  partial: {
    label: "Частично / прод",
    icon: ClockIcon,
    badge: "border-amber-500/40 bg-amber-500/15 text-amber-100",
  },
  na: {
    label: "N/A",
    icon: CircleSlashIcon,
    badge: "border-muted-foreground/30 bg-muted/50 text-muted-foreground",
  },
}

function filterBy(status: AuditStatus | "all") {
  if (status === "all") return auditChecklist
  return auditChecklist.filter((i) => i.status === status)
}

export function AuditChecklistSection() {
  const [tab, setTab] = useState<string>("all")
  const items = useMemo(() => filterBy(tab as AuditStatus | "all"), [tab])

  return (
    <section
      id="audit"
      aria-labelledby="audit-heading"
      className="mx-auto w-full max-w-[min(1280px,100%-1.5rem)] px-3 pb-16 sm:px-6"
    >
      <Card>
        <CardHeader>
          <CardTitle id="audit-heading">Технический чек-лист (SEO / UX)</CardTitle>
          <CardDescription>
            {AUDIT_SOURCE} На лендинге отмечено, что реализовано для одностраничного
            отчёта; пункты магазина — N/A.
          </CardDescription>
          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="outline" className={statusMeta.done.badge}>
              {auditStats.done} выполнено
            </Badge>
            <Badge variant="outline" className={statusMeta.partial.badge}>
              {auditStats.partial} частично
            </Badge>
            <Badge variant="outline" className={statusMeta.na.badge}>
              {auditStats.na} не применимо
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4 flex h-auto flex-wrap gap-1">
              <TabsTrigger value="all">Все ({auditChecklist.length})</TabsTrigger>
              <TabsTrigger value="done">Выполнено</TabsTrigger>
              <TabsTrigger value="partial">Частично</TabsTrigger>
              <TabsTrigger value="na">N/A</TabsTrigger>
            </TabsList>
            <TabsContent value={tab} className="mt-0">
              <ul className="max-h-[min(420px,50vh)] space-y-2 overflow-y-auto pr-1 text-sm">
                {items.map((item) => {
                  const meta = statusMeta[item.status]
                  const Icon = meta.icon
                  return (
                    <li
                      key={item.title}
                      className="border-border/60 flex gap-3 rounded-lg border px-3 py-2"
                    >
                      <Icon
                        className="text-muted-foreground mt-0.5 size-4 shrink-0"
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <p className="leading-snug">{item.title}</p>
                        {item.note ? (
                          <p className="text-muted-foreground mt-1 text-xs">{item.note}</p>
                        ) : null}
                      </div>
                      <Badge
                        variant="outline"
                        className={`h-fit shrink-0 text-[10px] uppercase ${meta.badge}`}
                      >
                        {meta.label}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </section>
  )
}