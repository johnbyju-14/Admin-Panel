"use client"

import { useState, useEffect } from "react"
import { getGames, deleteGame, boostGame, unboostGame, type Game } from "@/lib/quest-api"
import { toast } from "sonner"

interface GamesListWithBoostProps {
  refreshToken: number
  onEdit: (game: Game) => void
}

export default function GamesListWithBoost({ refreshToken, onEdit }: GamesListWithBoostProps) {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [boostingId, setBoostingId] = useState<string | null>(null)
  const [showPrioritySelector, setShowPrioritySelector] = useState<string | null>(null)
  const [selectedPriority, setSelectedPriority] = useState<number>(5)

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
        loadGames()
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

  const handleBoost = async (gameId: string, gameName: string) => {
    setBoostingId(gameId)
    try {
      const result = await boostGame(gameId, selectedPriority)
      if (result.success) {
        toast.success(`"${gameName}" boosted with priority ${selectedPriority}`)
        setShowPrioritySelector(null)
        loadGames()
      } else {
        toast.error('Failed to boost game')
      }
    } catch (error: any) {
      console.error('Failed to boost game:', error)
      toast.error(error.message || 'Failed to boost game')
    } finally {
      setBoostingId(null)
    }
  }

  const handleUnboost = async (gameId: string, gameName: string) => {
    if (!confirm(`Remove boost from "${gameName}"?`)) {
      return
    }

    setBoostingId(gameId)
    try {
      const result = await unboostGame(gameId)
      if (result.success) {
        toast.success(`"${gameName}" unboosted successfully`)
        loadGames()
      } else {
        toast.error('Failed to unboost game')
      }
    } catch (error: any) {
      console.error('Failed to unboost game:', error)
      toast.error(error.message || 'Failed to unboost game')
    } finally {
      setBoostingId(null)
    }
  }

  const handlePriorityChange = async (gameId: string, newPriority: number) => {
    try {
      await boostGame(gameId, newPriority)
      // Optimistic update
      setGames(games.map(g => g.id === gameId ? { ...g, priority: newPriority } : g))
    } catch (error: any) {
      console.error('Failed to update priority:', error)
      toast.error('Failed to update priority')
      loadGames() // Reload on error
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
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Boost Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Priority</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {games.map((game) => (
              <tr 
                key={game.id} 
                className={`transition ${
                  game.isBoosted 
                    ? 'bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/30' 
                    : 'hover:bg-muted/50'
                }`}
              >
                <td className="px-6 py-4 whitespace-nowrap font-medium">
                  {game.isBoosted && <span className="mr-2">🚀</span>}
                  {game.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    {game.mode}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    game.isActive 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                  }`}>
                    {game.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {game.isBoosted ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 font-medium">
                      🚀 Priority {game.priority}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">Not Boosted</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {game.isBoosted ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={game.priority}
                        onChange={(e) => {
                          const newPriority = parseInt(e.target.value)
                          handlePriorityChange(game.id, newPriority)
                        }}
                        className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-blue-600"
                        title={`Priority: ${game.priority}`}
                      />
                      <span className="text-xs text-muted-foreground min-w-[2ch]">{game.priority}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">-</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex gap-2">
                    {!game.isBoosted ? (
                      <>
                        {showPrioritySelector === game.id ? (
                          <div className="flex gap-2 items-center">
                            <select
                              value={selectedPriority}
                              onChange={(e) => setSelectedPriority(parseInt(e.target.value))}
                              className="px-2 py-1 text-xs border border-border rounded bg-background"
                            >
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(p => (
                                <option key={p} value={p}>Priority {p}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleBoost(game.id, game.name)}
                              disabled={boostingId === game.id}
                              className="px-3 py-1 text-xs bg-orange-600 text-white rounded hover:bg-orange-700 transition disabled:opacity-50"
                            >
                              {boostingId === game.id ? 'Boosting...' : 'Confirm'}
                            </button>
                            <button
                              onClick={() => setShowPrioritySelector(null)}
                              className="px-3 py-1 text-xs border border-border rounded hover:bg-muted transition"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setShowPrioritySelector(game.id)
                              setSelectedPriority(5)
                            }}
                            className="px-3 py-1 text-xs bg-orange-600 text-white rounded hover:bg-orange-700 transition"
                          >
                            Boost
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={() => handleUnboost(game.id, game.name)}
                        disabled={boostingId === game.id}
                        className="px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition disabled:opacity-50"
                      >
                        {boostingId === game.id ? 'Removing...' : 'Unboost'}
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(game)}
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(game.id, game.name)}
                      disabled={deletingId === game.id}
                      className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
