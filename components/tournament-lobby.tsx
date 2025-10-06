"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Users, Trophy, Play, Clock, Loader2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { dataStore } from "@/lib/data-store"

interface TournamentLobbyProps {
  tournamentId: string
}

export function TournamentLobby({ tournamentId }: TournamentLobbyProps) {
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()
  const [tournament, setTournament] = useState<any>(null)
  const [participants, setParticipants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isStarting, setIsStarting] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    loadTournamentData()
    const interval = setInterval(loadTournamentData, 3000) // Refresh every 3 seconds

    return () => clearInterval(interval)
  }, [tournamentId, user])

  const loadTournamentData = () => {
    try {
      const tournaments = dataStore.getTournaments()
      const tournamentData = tournaments.find((t: any) => t.id === tournamentId)

      if (!tournamentData) {
        toast({
          title: "Xatolik",
          description: "Turnir topilmadi",
          variant: "destructive",
        })
        router.push("/tournaments")
        return
      }

      setTournament(tournamentData)

      // Load participant details
      const allUsers = dataStore.getAllUsers()
      const participantDetails = tournamentData.participants
        .map((userId: string) => allUsers.find((u: any) => u.id === userId))
        .filter(Boolean)

      setParticipants(participantDetails)
      setLoading(false)
    } catch (error) {
      console.error("[v0] Error loading tournament:", error)
      setLoading(false)
    }
  }

  const handleStartTournament = () => {
    if (!tournament || !user) return

    setIsStarting(true)

    // Check if user is a participant
    if (!tournament.participants.includes(user.id)) {
      toast({
        title: "Xatolik",
        description: "Siz bu turnirga qo'shilmagansiz",
        variant: "destructive",
      })
      setIsStarting(false)
      return
    }

    // Navigate to tournament compete page
    setTimeout(() => {
      router.push(`/tournament/${tournamentId}`)
    }, 1000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 mx-auto text-battle-green mb-4 animate-spin" />
          <p className="text-muted-foreground">Turnir ma'lumotlari yuklanmoqda...</p>
        </div>
      </div>
    )
  }

  if (!tournament) {
    return null
  }

  const isParticipant = user && tournament.participants.includes(user.id)
  const canStart = tournament.status === "active" && isParticipant

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/tournaments">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Turnirlarga qaytish
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-battle-green rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Turnir Kutish Xonasi</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Tournament Info */}
          <Card className="border-2 border-battle-purple/20">
            <CardContent className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{tournament.name}</h1>
                  <p className="text-muted-foreground">{tournament.description}</p>
                </div>
                <Badge
                  className={
                    tournament.status === "active"
                      ? "bg-battle-green"
                      : tournament.status === "upcoming"
                        ? "bg-battle-blue"
                        : "bg-gray-500"
                  }
                >
                  {tournament.status === "active"
                    ? "Faol"
                    : tournament.status === "upcoming"
                      ? "Kutilmoqda"
                      : "Tugagan"}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Users className="w-8 h-8 mx-auto text-battle-purple mb-2" />
                  <div className="text-2xl font-bold">{participants.length}</div>
                  <div className="text-sm text-muted-foreground">Ishtirokchilar</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Trophy className="w-8 h-8 mx-auto text-battle-blue mb-2" />
                  <div className="text-2xl font-bold">{tournament.subject}</div>
                  <div className="text-sm text-muted-foreground">Fan</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Clock className="w-8 h-8 mx-auto text-battle-green mb-2" />
                  <div className="text-2xl font-bold">{tournament.duration} daqiqa</div>
                  <div className="text-sm text-muted-foreground">Davomiyligi</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Participants List */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-battle-purple" />
                Ishtirokchilar ({participants.length}/{tournament.maxParticipants})
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {participants.map((participant: any, index: number) => (
                  <div key={participant.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <Avatar>
                      <AvatarFallback className="bg-battle-purple text-white">
                        {participant.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{participant.name}</div>
                      <div className="text-xs text-muted-foreground">#{index + 1}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card className="border-2 border-battle-green/20">
            <CardContent className="p-6">
              {!isParticipant ? (
                <div className="text-center py-8">
                  <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Siz bu turnirga qo'shilmagansiz</h3>
                  <p className="text-muted-foreground mb-4">Turnirga qaytib, "Qo'shilish" tugmasini bosing</p>
                  <Link href="/tournaments">
                    <Button variant="outline">Turnirlarga qaytish</Button>
                  </Link>
                </div>
              ) : canStart ? (
                <div className="text-center py-8">
                  <Trophy className="w-16 h-16 mx-auto text-battle-green mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Turnir boshlashga tayyor!</h3>
                  <p className="text-muted-foreground mb-6">Turnirni boshlash uchun quyidagi tugmani bosing</p>
                  <Button
                    size="lg"
                    className="bg-battle-green hover:bg-battle-green/90 text-lg px-8"
                    onClick={handleStartTournament}
                    disabled={isStarting}
                  >
                    {isStarting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Boshlanmoqda...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        Turnirni Boshlash
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-16 h-16 mx-auto text-battle-blue mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Turnir hali boshlanmadi</h3>
                  <p className="text-muted-foreground">
                    Turnir boshlanishini kutib turing. Sahifa avtomatik yangilanadi.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
