import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"
import {
  AlertTriangleIcon,
  ClockIcon,
  MoonIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import { useMemo, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  shiftStatusAccentClass,
  shiftStatusBadgeClass,
  shiftStatusProgressClass,
} from "@/lib/shift-status"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  FUNNEL,
  OUTSOURCE_TEAM,
  PERIODS,
  SPEED,
  TIMING,
  TREND_ROWS,
  type PeriodId,
} from "@/data"
import { useAnimatedNumber } from "@/hooks/use-animated-number"
import {
  calcStaff,
  loadStatus,
  recommendation,
  warmGrowthPct,
} from "@/lib/report"

const trendConfig = {
  warm: { label: "Тёплые", color: "var(--chart-1)" },
  hot: { label: "Горячие", color: "var(--chart-2)" },
} satisfies ChartConfig

export function ReportDashboard() {
  const [period, setPeriod] = useState<PeriodId>("august")
  const [funnelType, setFunnelType] = useState<"warm" | "hot">("warm")
  const [managers, setManagers] = useState(OUTSOURCE_TEAM.managersPerShiftAvg)
  const [recoOpen, setRecoOpen] = useState(false)

  const p = PERIODS[period]
  const staff = calcStaff()
  const status = loadStatus(managers)
  const reco = recommendation(managers)
  const funnel = FUNNEL[funnelType]

  const warm = useAnimatedNumber(p.warmPerDay)
  const hot = useAnimatedNumber(p.hotPerDay)
  const launch = useAnimatedNumber(p.launchAvgContacts)
  const peak = useAnimatedNumber(p.launchPeakContacts)
  const growth = warmGrowthPct(period)

  const funnelChart = useMemo(
    () => funnel.map((step) => ({ stage: step.stage, value: step.count })),
    [funnel],
  )

  const loadPct = Math.min(100, (status.ratio ?? 1) * 100)

  return (
    <main
      id="main"
      className="mx-auto w-full max-w-[min(1280px,100%-1.5rem)] px-3 pb-24 pt-6 sm:px-6 md:pt-10"
    >
      <header className="mb-8 flex flex-col gap-4 md:mb-10">
        <Badge variant="secondary" className="w-fit">
          NovaSkill · EdTech · июнь–август 2024
        </Badge>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Свой отдел продаж вместо аутсорса?
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              Интерактивный отчёт для коммерческого директора: решение читается за{" "}
              <span className="text-foreground font-medium">30–40 секунд</span>.
            </p>
          </div>
          <Dialog open={recoOpen} onOpenChange={setRecoOpen}>
            <DialogTrigger render={<Button variant="default" className="shrink-0" />}>
              Показать рекомендацию
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto px-6 py-6 sm:max-w-lg">
              <DialogHeader className="px-0">
                <DialogTitle>{reco.title}</DialogTitle>
                <DialogDescription className="text-pretty">
                  {reco.scenarioNote}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3 px-0 py-4 text-sm">
                <p className="text-muted-foreground font-medium">Почему</p>
                <ul className="flex flex-col gap-2 pl-1">
                  {reco.bullets.map((b) => (
                    <li key={b} className="ml-4 list-disc pl-1">
                      {b}
                    </li>
                  ))}
                </ul>
                <Separator />
                <p className="text-muted-foreground font-medium">Как внедрять</p>
                <ol className="flex flex-col gap-2 pl-1">
                  {reco.plan.map((step) => (
                    <li key={step} className="ml-4 list-decimal pl-1">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <DialogFooter className="mt-2 px-0 sm:justify-end">
                <DialogClose render={<Button type="button" />}>Понятно</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <Alert>
          <TrendingUpIcon data-icon="inline-start" />
          <AlertTitle>Гибридная модель</AlertTitle>
          <AlertDescription>
            Своё ядро на вечер и эфиры + аутсорс на пики. 64% лидов вечером, медиана касания —{" "}
            {SPEED.medianFirstTouch}.
          </AlertDescription>
        </Alert>
      </header>

      <motion.div
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12"
        layout
      >
        <Card className="xl:col-span-12">
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Динамика потока</CardTitle>
              <CardDescription>Ключевые KPI по месяцам</CardDescription>
            </div>
            <Tabs
              value={period}
              onValueChange={(v) => setPeriod(v as PeriodId)}
              className="w-full sm:w-auto"
            >
              <TabsList>
                <TabsTrigger value="june">Июнь</TabsTrigger>
                <TabsTrigger value="july">Июль</TabsTrigger>
                <TabsTrigger value="august">Август</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              <motion.div
                key={period}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-2 gap-3 lg:grid-cols-4"
              >
                <Kpi label="Тёплых / день" value={warm} />
                <Kpi label="Горячих / день" value={hot} accent />
                <Kpi label="Эфир (средн.)" value={launch} />
                <Kpi label="Пик / сутки" value={peak} />
              </motion.div>
            </AnimatePresence>
            <p className="text-muted-foreground mt-4 text-sm">
              Рост тёплого потока к июню:{" "}
              <Badge variant="outline" className="text-accent align-middle">
                +{growth}%
              </Badge>
            </p>
            <Tabs value={period} className="mt-6">
              <TabsContent value={period} className="mt-0">
                <ChartContainer config={trendConfig} className="aspect-[21/9] min-h-[220px] w-full">
                  <LineChart data={TREND_ROWS} margin={{ left: 8, right: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} width={40} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Line
                      type="monotone"
                      dataKey="warm"
                      stroke="var(--color-warm)"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                      isAnimationActive
                      animationDuration={700}
                    />
                    <Line
                      type="monotone"
                      dataKey="hot"
                      stroke="var(--color-hot)"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      isAnimationActive
                      animationDuration={900}
                    />
                  </LineChart>
                </ChartContainer>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="md:col-span-1 xl:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MoonIcon data-icon="inline-start" />
              Когда поток
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Stat value="64%" label={`контактов ${TIMING.eveningWindow}`} />
            <Stat value="7/7" label="обработка без выходных" />
            <Stat value={`${TIMING.peakLaunchDays} дн.`} label="пик после эфира" />
          </CardContent>
        </Card>

        <Card className="md:col-span-1 xl:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClockIcon data-icon="inline-start" />
              Скорость аутсорса
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Stat value={SPEED.medianFirstTouch} label="медиана 1-го касания" warn />
            <Stat value={`${SPEED.within15minPct}%`} label="ответ за 15 мин" warn />
            <Stat value={`${SPEED.within3hPct}%`} label="за 3 раб. часа" />
          </CardContent>
          <CardFooter>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {SPEED.automationFirstPct}% диалогов сначала закрывает только автоматика.
            </p>
          </CardFooter>
        </Card>

        <Card className="md:col-span-2 xl:col-span-4">
          <CardHeader>
            <CardTitle>Штат (расчёт)</CardTitle>
            <CardDescription>По допущениям ТЗ</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <Row k="На смене" v={staff.perShiftRounded} />
            <Row k="Штат 5/2" v={staff.headcount52} />
            <Row k="С резервом" v={staff.withReserve} />
            <Row k="С пиками" v={staff.withPeak} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Воронка</CardTitle>
              <CardDescription>Из 100 контактов · до оплаты за 14 дней</CardDescription>
            </div>
            <ToggleGroup
              value={[funnelType]}
              onValueChange={(v) => {
                const next = v[0] as "warm" | "hot" | undefined
                if (next) setFunnelType(next)
              }}
              variant="outline"
              size="sm"
            >
              <ToggleGroupItem value="warm">Тёплые</ToggleGroupItem>
              <ToggleGroupItem value="hot">Горячие</ToggleGroupItem>
            </ToggleGroup>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ value: { label: "Конверсия", color: "var(--chart-1)" } }}
              className="min-h-[240px] w-full"
            >
              <BarChart data={funnelChart} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={120}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="value"
                  fill="var(--color-value)"
                  radius={6}
                  isAnimationActive
                  animationDuration={600}
                  key={funnelType}
                />
              </BarChart>
            </ChartContainer>
            <p className="mt-2 text-sm">
              Оплата:{" "}
              <span className="text-accent font-semibold">
                {funnel[funnel.length - 1]?.count ?? 0}
              </span>{" "}
              из 100
            </p>
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UsersIcon data-icon="inline-start" />
              Сценарий смены
            </CardTitle>
            <CardDescription>
              {managers.toFixed(1).replace(".", ",")} менеджеров ·{" "}
              {status.hoursPerManager.toFixed(1).replace(".", ",")} ч полезных / чел.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Slider
              value={[managers]}
              min={4}
              max={14}
              step={0.1}
              onValueChange={(v) => {
                const n = Array.isArray(v) ? v[0] : v
                if (typeof n === "number") setManagers(n)
              }}
            />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground text-sm">Статус</span>
              <Badge
                variant={status.status === "deficit" ? "destructive" : "outline"}
                className={cn(shiftStatusBadgeClass(status.status))}
              >
                {status.label}
              </Badge>
              <span
                className={cn(
                  "text-xs font-medium tabular-nums",
                  shiftStatusAccentClass(status.status),
                )}
              >
                {loadPct.toFixed(0)}% нагрузки
              </span>
            </div>
            <Progress
              value={loadPct}
              className={cn("h-2", shiftStatusProgressClass(status.status))}
            />
            <p className="text-muted-foreground text-sm">{status.detail}</p>
            {status.status === "deficit" && (
              <p className="flex items-start gap-2 text-sm">
                <AlertTriangleIcon data-icon="inline-start" className="text-destructive mt-0.5" />
                Нагрузка выше нормы 48 ч полезной работы.
              </p>
            )}
            {status.status === "balance" && (
              <p className="flex items-start gap-2 text-sm text-emerald-200/90">
                <TrendingUpIcon
                  data-icon="inline-start"
                  className="mt-0.5 text-emerald-400"
                />
                Оптимальное покрытие суточной нормы без лишнего резерва.
              </p>
            )}
            {status.status === "reserve" && (
              <p className="flex items-start gap-2 text-sm text-violet-200/90">
                <UsersIcon data-icon="inline-start" className="mt-0.5 text-violet-400" />
                Запас мощности на пики эфиров и отпуска.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </main>
  )
}

function Kpi({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent?: boolean
}) {
  return (
    <div className="bg-muted/50 flex flex-col gap-1 rounded-xl border p-4">
      <span
        className={
          accent
            ? "text-accent text-3xl font-semibold tabular-nums tracking-tight"
            : "text-3xl font-semibold tabular-nums tracking-tight"
        }
      >
        {value}
      </span>
      <span className="text-muted-foreground text-xs leading-snug">{label}</span>
    </div>
  )
}

function Stat({ value, label, warn }: { value: string; label: string; warn?: boolean }) {
  return (
    <div className="bg-muted/40 rounded-lg border px-3 py-2.5">
      <span className={warn ? "text-destructive text-xl font-semibold" : "text-xl font-semibold"}>
        {value}
      </span>
      <span className="text-muted-foreground mt-0.5 block text-xs">{label}</span>
    </div>
  )
}

function Row({ k, v }: { k: string; v: number }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2 last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-lg font-semibold tabular-nums">{v}</span>
    </div>
  )
}