export default function TrafficData() {
  const trafficSources = [
    {
      source: "Direct",
      visits: "1500",
      uniqueVisitors: "1200",
      bounceRate: "40%",
      avgSessionDuration: "00:03:45",
      progressToGoal: 60,
    },
    {
      source: "Natural",
      visits: "3000",
      uniqueVisitors: "2500",
      bounceRate: "35%",
      avgSessionDuration: "00:04:20",
      progressToGoal: 75,
    },
    {
      source: "Referral",
      visits: "1000",
      uniqueVisitors: "850",
      bounceRate: "45%",
      avgSessionDuration: "00:03:10",
      progressToGoal: 80,
    },
  ]

  const getProgressColor = (value: number) => {
    if (value >= 75) return "bg-green-500"
    if (value >= 60) return "bg-orange-500"
    return "bg-red-500"
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Traffic data</h3>
        <button className="text-sm text-muted-foreground hover:text-foreground transition">Export data</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">SOURCE</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">VISITS</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">UNIQUE VISITORS</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">BOUNCE RATE</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">AVG. SESSION DURATION</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">PROGRESS TO GOAL (%)</th>
            </tr>
          </thead>
          <tbody>
            {trafficSources.map((source, index) => (
              <tr key={index} className="border-b border-border hover:bg-muted/50 transition">
                <td className="py-3 px-4 font-medium">{source.source}</td>
                <td className="py-3 px-4">{source.visits}</td>
                <td className="py-3 px-4">{source.uniqueVisitors}</td>
                <td className="py-3 px-4">{source.bounceRate}</td>
                <td className="py-3 px-4">{source.avgSessionDuration}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getProgressColor(source.progressToGoal)}`}
                        style={{ width: `${source.progressToGoal}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium">{source.progressToGoal}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

