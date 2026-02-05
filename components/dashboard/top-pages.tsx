export default function TopPages() {
  const pages = [
    { url: "/dashboard", views: 6465, change: "+1.7%", visitors: 1078, visitorChange: "+1.2%" },
    { url: "/affiliate", views: 3687, change: "+1.4%", visitors: 801, visitorChange: "+0.9%" },
    { url: "/contract", views: 2918, change: "+2.6%", visitors: 655, visitorChange: "+1.4%" },
    { url: "/products", views: 4882, change: "-0.7%", visitors: 936, visitorChange: "-0.3%" },
    { url: "/sign-in", views: 1527, change: "+1.1%", visitors: 389, visitorChange: "+0.8%" },
    { url: "/about", views: 2103, change: "-0.9%", visitors: 450, visitorChange: "-1.5%" },
  ]

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Top pages</h3>
        <button className="text-sm text-muted-foreground hover:text-foreground transition">Export data</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">PAGE URL</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">VIEWS</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">UNIQUE VISITORS</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((page, index) => (
              <tr key={index} className="border-b border-border hover:bg-muted/50 transition">
                <td className="py-3 px-4 font-medium">{page.url}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <span>{page.views}</span>
                    <span className="text-green-400 text-xs">{page.change}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <span>{page.visitors}</span>
                    <span className="text-green-400 text-xs">{page.visitorChange}</span>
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

