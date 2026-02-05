"use client"

import { useState, useEffect } from "react"
import AdminLayout from "@/components/layout/admin-layout"
import GamesListWithBoost from "@/components/games/games-list-with-boost"
import CreateGameForm from "@/components/games/create-game-form"
import { getBoostedGames, getGameById, type Game } from "@/lib/quest-api"
import { toast } from "sonner"

export default function GamesPage() {
  const [showGameForm, setShowGameForm] = useState(false)
  const [editingGame, setEditingGame] = useState<Game | null>(null)
  const [loadingEditGame, setLoadingEditGame] = useState(false)
  const [listRefreshTrigger, setListRefreshTrigger] = useState(0)
  const [boostedGames, setBoostedGames] = useState<Game[]>([])
  const [loadingBoosted, setLoadingBoosted] = useState(true)

  useEffect(() => {
    loadBoostedGames()
  }, [listRefreshTrigger])

  const loadBoostedGames = async () => {
    setLoadingBoosted(true)
    try {
      const response = await getBoostedGames()
      if (response.success && response.data) {
        setBoostedGames(response.data)
      }
    } catch (error: any) {
      console.error('Failed to load boosted games:', error)
    } finally {
      setLoadingBoosted(false)
    }
  }

  const handleCreateSuccess = () => {
    setShowGameForm(false)
    setListRefreshTrigger(t => t + 1)
    toast.success("Game created successfully!")
  }

  const handleEditSuccess = () => {
    setEditingGame(null)
    setShowGameForm(false)
    setListRefreshTrigger(t => t + 1)
    toast.success("Game updated successfully!")
  }

  const handleEdit = async (game: Game) => {
    setEditingGame(null)
    setShowGameForm(true)
    setLoadingEditGame(true)
    try {
      const response = await getGameById(game.id)
      if (response.success && response.data) {
        const data = response.data as Record<string, unknown>
        setEditingGame({
          ...data,
          subType: (data.category ?? data.subType) as string,
        } as Game)
      } else {
        toast.error("Failed to load game details")
        setShowGameForm(false)
      }
    } catch (error: unknown) {
      console.error("Failed to load game details:", error)
      toast.error(error instanceof Error ? error.message : "Failed to load game details")
      setShowGameForm(false)
    } finally {
      setLoadingEditGame(false)
    }
  }

  const handleCancel = () => {
    setShowGameForm(false)
    setEditingGame(null)
    setLoadingEditGame(false)
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-3xl font-bold mb-2">Games Management</h1>
            <p className="text-muted-foreground">
              Create, edit, and manage all games. Boost games to promote them to users.
            </p>
          </div>

          {/* Boosted Games Preview */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">Currently Boosted Games</h2>
            {loadingBoosted ? (
              <p className="text-sm text-muted-foreground">Loading boosted games...</p>
            ) : boostedGames.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground mb-3">
                  {boostedGames.length} {boostedGames.length === 1 ? 'game is' : 'games are'} currently boosted and shown to users
                </p>
                <div className="space-y-2">
                  {boostedGames.map((game) => (
                    <div 
                      key={game.id} 
                      className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                    >
                      <span className="text-2xl">🚀</span>
                      <div className="flex-1">
                        <p className="font-medium">{game.name}</p>
                        <p className="text-xs text-muted-foreground">{game.mode} • {game.type}</p>
                      </div>
                      <span className="px-3 py-1 text-xs rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 font-medium">
                        Priority {game.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No games are currently boosted. Use the "Boost" button in the games list below to promote games.
              </p>
            )}
          </div>

          {/* Create Game Button */}
          <div className="bg-card border border-border rounded-xl p-6">
            <button
              onClick={() => {
                setShowGameForm(!showGameForm)
                setEditingGame(null)
              }}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              {showGameForm && !editingGame ? '− Close Form' : '➕ Create New Game'}
            </button>
          </div>

          {/* Create/Edit Game Form */}
          {(showGameForm || editingGame || loadingEditGame) && (
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                  {editingGame || loadingEditGame ? "Edit Game" : "Create New Game"}
                </h2>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition"
                >
                  Close
                </button>
              </div>
              {loadingEditGame ? (
                <p className="text-sm text-muted-foreground py-8">Loading game details...</p>
              ) : (
                <CreateGameForm
                  mode={editingGame ? "edit" : "create"}
                  gameId={editingGame?.id}
                  initialData={editingGame || undefined}
                  onSuccess={editingGame ? handleEditSuccess : handleCreateSuccess}
                  onCancel={handleCancel}
                />
              )}
            </div>
          )}

          {/* Games List with Boost Controls */}
          <div>
            <h2 className="text-xl font-bold mb-4">All Games</h2>
            <GamesListWithBoost
              refreshToken={listRefreshTrigger}
              onEdit={handleEdit}
            />
          </div>

          {/* Informational Notes */}
          <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground mb-2">📋 Game Management Notes</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Boost Priority:</strong> Range from 1-10, where higher numbers appear first. 
                Boosted games are shown via the <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">GET /games/boosted</code> endpoint.
              </li>
              <li>
                <strong>Priority Slider:</strong> Adjust the priority of boosted games in real-time using the slider in the games list.
              </li>
              <li>
                <strong>Visual Indicators:</strong> Boosted games have a 🚀 icon and blue background highlight for easy identification.
              </li>
              <li>
                <strong>Best Practice:</strong> Keep boosted games between 5-10 for optimal performance and user experience.
              </li>
              <li>
                <strong>Game Status:</strong> Only active games are shown to users. Use "Delete" to deactivate a game.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
