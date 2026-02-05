"use client"

import { useState, useEffect } from "react"
import { getGames, deleteGame, type Game } from "@/lib/quest-api"
import { toast } from "sonner"

interface GamesListProps {
  refreshToken: number
  onEdit: (game: Game) => void
}

export default function GamesList({ refreshToken, onEdit }: GamesListProps) {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    loadGames()
  }, [refreshToken])

  const loadGames = async () => {
    setIsLoading(true)
    try {
      const response = await getGames()
      if (response.success && response.data) {
        setGames(response.data)
      }
    } catch (error: any) {
      console.error('Failed to load games:', error)
      toast.error('Failed to load games')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (gameId: string, gameName: string) => {
    if (!confirm(`Are you sure you want to deactivate "${gameName}"? This will set the game as inactive.`)) {
      return
    }

    setDeletingId(gameId)
    try {
      const result = await deleteGame(gameId)
      if (result.success) {
        toast.success('Game deactivated successfully')
        loadGames() // Reload the list
      } else {
        toast.error('Failed to deactivate game')
      }
    } catch (error: any) {
      console.error('Failed to delete game:', error)
      toast.error(error.message || 'Failed to deactivate game')
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-muted-foreground">Loading games...</p>
      </div>
    )
  }

  if (games.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-muted-foreground">No games found. Create your first game!</p>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Mode</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Duration</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Point System</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Max Points</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {games.map((game) => (
              <tr key={game.id} className="hover:bg-muted/50 transition">
                <td className="px-6 py-4 whitespace-nowrap font-medium">{game.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                    {game.mode}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {game.durationSeconds ? (
                    <span className="text-sm">
                      {game.durationSeconds >= 3600 
                        ? `${Math.floor(game.durationSeconds / 3600)}h ${Math.floor((game.durationSeconds % 3600) / 60)}m`
                        : game.durationSeconds >= 60
                        ? `${Math.floor(game.durationSeconds / 60)}m ${game.durationSeconds % 60}s`
                        : `${game.durationSeconds}s`
                      }
                    </span>
                  ) : (
                    <span className="text-sm text-gray-500">Unlimited</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{game.pointSystem}</td>
                <td className="px-6 py-4 whitespace-nowrap">{game.maxPoints}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    game.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {game.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex gap-3">
                    <button
                      onClick={() => onEdit(game)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(game.id, game.name)}
                      disabled={deletingId === game.id}
                      className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deletingId === game.id ? 'Deleting...' : 'Delete'}
                    </button>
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
