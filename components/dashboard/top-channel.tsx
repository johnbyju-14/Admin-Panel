export default function TopChannel() {
  const channels = [
    { name: "Google", icon: "🔍", percentage: "40%", total: "31,731" },
    { name: "Instagram", icon: "📷", percentage: "30%", total: "23,798" },
    { name: "Facebook", icon: "f", percentage: "15%", total: "11,899" },
    { name: "X", icon: "𝕏", percentage: "13%", total: "10,313" },
  ]

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Visitors</p>
          <h3 className="text-2xl font-bold">
            79,328 <span className="text-green-400 text-sm">+2.6%</span>
          </h3>
        </div>
        <button className="text-sm text-muted-foreground hover:text-foreground transition">Export data</button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 pb-4 border-b border-border text-xs text-muted-foreground font-semibold">
          <div>CHANNEL</div>
          <div>PERCENTAGE</div>
          <div>TOTAL</div>
        </div>

        {channels.map((channel, index) => (
          <div key={index} className="grid grid-cols-3 gap-2 items-center py-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm">
                {channel.icon}
              </div>
              <span className="font-medium">{channel.name}</span>
            </div>
            <div className="text-sm">{channel.percentage}</div>
            <div className="text-sm font-medium">{channel.total}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

