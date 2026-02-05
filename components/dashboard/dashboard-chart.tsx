"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { date: "01 Jun", natural: 80000, referral: 40000, direct: 50000 },
  { date: "02 Jun", natural: 70000, referral: 45000, direct: 55000 },
  { date: "03 Jun", natural: 75000, referral: 50000, direct: 58000 },
  { date: "04 Jun", natural: 95000, referral: 60000, direct: 65000 },
  { date: "05 Jun", natural: 85000, referral: 55000, direct: 60000 },
  { date: "06 Jun", natural: 60000, referral: 40000, direct: 45000 },
  { date: "07 Jun", natural: 65000, referral: 35000, direct: 50000 },
  { date: "08 Jun", natural: 75000, referral: 45000, direct: 60000 },
  { date: "09 Jun", natural: 80000, referral: 70000, direct: 65000 },
  { date: "10 Jun", natural: 90000, referral: 65000, direct: 70000 },
  { date: "11 Jun", natural: 50000, referral: 40000, direct: 45000 },
  { date: "12 Jun", natural: 55000, referral: 35000, direct: 50000 },
]

export default function DashboardChart() {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
          <XAxis dataKey="date" stroke="#666" style={{ fontSize: "12px" }} />
          <YAxis stroke="#666" style={{ fontSize: "12px" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1a1a1a",
              border: "1px solid #333",
              borderRadius: "8px",
            }}
            labelStyle={{ color: "#fff" }}
          />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="line" />
          <Line
            type="monotone"
            dataKey="natural"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            name="Natural"
          />
          <Line
            type="monotone"
            dataKey="referral"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            name="Referral"
          />
          <Line
            type="monotone"
            dataKey="direct"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            name="Direct"
            opacity={0.6}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

