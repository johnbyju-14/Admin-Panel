import type { ReactNode } from "react"

interface KpiCardProps {
  title: string
  value: string
  change: string
  period: string
  icon: ReactNode
  negative?: boolean
}

export default function KpiCard({ title, value, change, period, icon, negative }: KpiCardProps) {
  const changeColor = negative ? "text-red-400" : "text-green-400"

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {icon}
      </div>
      <div className="space-y-2">
        <p className="text-3xl font-bold">{value}</p>
        <p className={`text-xs ${changeColor}`}>
          {change} {period}
        </p>
      </div>
    </div>
  )
}

