"use client"

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

export default function SessionDevices() {
  const data = [
    { name: "Desktop", value: 42.1, color: "#3b82f6" },
    { name: "Mobile", value: 33.7, color: "#f97316" },
    { name: "Tablet", value: 19.6, color: "#3b82f6" },
  ]

  const devices = [
    { name: "Desktop", percentage: "42.1%", icon: "📱" },
    { name: "Mobile", percentage: "33.7%", icon: "📱" },
    { name: "Tablet", percentage: "19.6%", icon: "📱" },
  ]

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h3 className="text-xl font-bold mb-6">Session devices</h3>

      <div className="flex flex-col items-center justify-center">
        <div className="w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex gap-8 mt-8">
          {devices.map((device, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl mb-2">{device.icon}</div>
              <p className="text-sm text-muted-foreground">{device.name}</p>
              <p className="text-lg font-bold">{device.percentage}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

