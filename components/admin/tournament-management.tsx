"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ArrowLeft, Plus, Trophy, Users, Calendar, Play, Pause, Square, Swords, UserPlus } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { SUBJECTS } from "@/lib/subjects"
import { AIQuestionGenerator } from "@/components/admin/ai-question-generator"
import { dataStore } from "@/lib/data-store"

interface Tournament {
  id: string
  name: string
  description: string
  subject: string
  testId: string
  startDate: string
  duration: number
  maxParticipants: number
  participants: string[]
  status: "upcoming" | "active" | "completed" | "cancelled"
  prizePool: number
  prizes: any[]
  createdAt: string
  type: "1vs1" | "team"
  category: "university" | "school"
}

export function TournamentManagement() {
  const { toast } = useToast()
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isManageUsersDialogOpen, setIsManageUsersDialogOpen] = useState(false)
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null)
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [allUsers, setAllUsers] = useState<any[]>([])
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [aiGeneratedQuestions, setAiGeneratedQuestions] = useState<any[]>([])
  const [newTournament, setNewTournament] = useState({
    name: "",
    description: "",
    subjectId: "",
    category: "university" as "university" | "school",
    tournamentType: "1vs1" as "1vs1" | "team",
    prizeDescription: "",
    startDate: "",
    endDate: "",
    maxParticipants: 100,
    testId: undefined as string | undefined,
  })

  useEffect(() => {
    fetchTournaments()
    fetchAllUsers()
  }, [])

  const fetchAllUsers = () => {
    try {
      const users = dataStore.getAllUsers()
      setAllUsers(users)
    } catch (error) {
      console.error("[v0] Error fetching users:", error)
    }
  }

  const fetchTournaments = () => {
    try {
      const data = dataStore.getTournaments()
      console.log("[v0] Loaded tournaments:", data.length)
      setTournaments(data as any)
    } catch (error) {
      console.error("[v0] Error fetching tournaments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAIQuestionsGenerated = (questions: any[]) => {
    console.log("[v0] AI questions generated:", questions.length)
    setAiGeneratedQuestions(questions)

    const subject = newTournament.subjectId || "General"
    const testId = `test_${Date.now()}`
    const test = {
      id: testId,
      title: `${subject} - AI Generated Test`,
      subject: subject,
      duration: 30,
      questions: questions.map((q) => ({
        question: q.question,
        options: q.options,
        correct: q.correct,
        explanation: q.explanation,
      })),
      createdBy: "admin",
      createdAt: new Date().toISOString(),
      status: "active" as const,
    }

    console.log("[v0] Saving test:", testId)
    dataStore.saveTest(test)

    setNewTournament((prev) => ({ ...prev, testId }))

    toast({
      title: "Test yaratildi",
      description: `${questions.length} ta savol testga qo'shildi. Endi turnir ma'lumotlarini to'ldiring.`,
    })
  }

  const handleCreateTournament = () => {
    console.log("[v0] Creating tournament with data:", newTournament)

    if (!newTournament.name || !newTournament.subjectId || !newTournament.startDate || !newTournament.endDate) {
      toast({
        title: "Xatolik",
        description: "Barcha majburiy maydonlarni to'ldiring",
        variant: "destructive",
      })
      return
    }

    if (!newTournament.testId) {
      toast({
        title: "Xatolik",
        description: "Test yaratilmagan. Iltimos, AI bilan savollar yarating yoki qo'lda test tanlang",
        variant: "destructive",
      })
      return
    }

    try {
      const tournament = {
        id: Date.now().toString(),
        name: newTournament.name,
        description: newTournament.description,
        subject: newTournament.subjectId,
        testId: newTournament.testId,
        startDate: newTournament.startDate,
        duration: 30,
        maxParticipants: newTournament.maxParticipants,
        participants: [],
        status: "upcoming" as const,
        prizePool: 0,
        prizes: [],
        createdAt: new Date().toISOString(),
        type: newTournament.tournamentType,
        category: newTournament.category,
      }

      console.log("[v0] Saving tournament:", tournament.id)
      dataStore.saveTournament(tournament)

      toast({
        title: "Muvaffaqiyatli!",
        description: "Turnir yaratildi va o'quvchilar uchun ko'rinadi",
      })

      setIsCreateDialogOpen(false)
      setNewTournament({
        name: "",
        description: "",
        subjectId: "",
        category: "university",
        tournamentType: "1vs1",
        prizeDescription: "",
        startDate: "",
        endDate: "",
        maxParticipants: 100,
        testId: undefined,
      })
      setAiGeneratedQuestions([])
      fetchTournaments()
    } catch (error) {
      console.error("[v0] Error creating tournament:", error)
      toast({
        title: "Xatolik",
        description: "Turnir yaratishda xatolik yuz berdi",
        variant: "destructive",
      })
    }
  }

  const handleUpdateStatus = (tournamentId: string, newStatus: string) => {
    try {
      const tournaments = dataStore.getTournaments()
      const tournament = tournaments.find((t) => t.id === tournamentId)
      if (tournament) {
        tournament.status = newStatus as Tournament["status"]
        dataStore.saveTournament(tournament)
        fetchTournaments()

        toast({
          title: "Yangilandi",
          description: "Turnir holati o'zgartirildi",
        })
      }
    } catch (error) {
      console.error("[v0] Error updating tournament:", error)
    }
  }

  const handleOpenManageUsers = (tournament: Tournament) => {
    setSelectedTournament(tournament)
    setSelectedUsers(tournament.participants || [])
    setIsManageUsersDialogOpen(true)
  }

  const handleSaveParticipants = () => {
    if (!selectedTournament) return

    try {
      const tournament = dataStore.getTournaments().find((t) => t.id === selectedTournament.id)
      if (tournament) {
        tournament.participants = selectedUsers
        dataStore.saveTournament(tournament)
        fetchTournaments()

        toast({
          title: "Saqlandi",
          description: `${selectedUsers.length} ta ishtirokchi qo'shildi`,
        })

        setIsManageUsersDialogOpen(false)
        setSelectedTournament(null)
        setSelectedUsers([])
      }
    } catch (error) {
      console.error("[v0] Error saving participants:", error)
      toast({
        title: "Xatolik",
        description: "Ishtirokchilarni saqlashda xatolik",
        variant: "destructive",
      })
    }
  }

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-battle-green"
      case "upcoming":
        return "bg-battle-blue"
      case "completed":
        return "bg-gray-500"
      case "cancelled":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Play className="w-4 h-4" />
      case "upcoming":
        return <Calendar className="w-4 h-4" />
      case "completed":
        return <Square className="w-4 h-4" />
      default:
        return <Pause className="w-4 h-4" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Faol"
      case "upcoming":
        return "Kutilmoqda"
      case "completed":
        return "Tugagan"
      case "cancelled":
        return "Bekor qilingan"
      default:
        return status
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Adminpanelga qaytish
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-battle-green rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Turnir Boshqaruvi</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Turnir Boshqaruvi</h1>
            <p className="text-muted-foreground">Barcha fanlar uchun turnirlar yarating va boshqaring</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-battle-green hover:bg-battle-green/90">
                <Plus className="w-4 h-4 mr-2" />
                Yangi Turnir
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yangi Turnir Yaratish</DialogTitle>
                <DialogDescription>O'quvchilar uchun yangi turnir tashkil qiling</DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="manual" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="manual">Qo'lda Yaratish</TabsTrigger>
                  <TabsTrigger value="ai">AI bilan Yaratish</TabsTrigger>
                </TabsList>

                <TabsContent value="manual" className="space-y-6 mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Turnir Nomi</Label>
                    <Input
                      id="name"
                      value={newTournament.name}
                      onChange={(e) => setNewTournament({ ...newTournament, name: e.target.value })}
                      placeholder="masalan, Matematika Chempionati 2024"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Tavsif</Label>
                    <Textarea
                      id="description"
                      value={newTournament.description}
                      onChange={(e) => setNewTournament({ ...newTournament, description: e.target.value })}
                      placeholder="Turnir haqida ma'lumot..."
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="subject">Fan</Label>
                      <Select
                        value={newTournament.subjectId}
                        onValueChange={(value) => setNewTournament({ ...newTournament, subjectId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Fanni tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                          {SUBJECTS.map((subject) => (
                            <SelectItem key={subject} value={subject}>
                              {subject}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Kategoriya</Label>
                      <Select
                        value={newTournament.category}
                        onValueChange={(value: "university" | "school") =>
                          setNewTournament({ ...newTournament, category: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Kategoriyani tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="university">Universitet</SelectItem>
                          <SelectItem value="school">Maktab</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Turnir Turi</Label>
                    <RadioGroup
                      value={newTournament.tournamentType}
                      onValueChange={(value: "1vs1" | "team") =>
                        setNewTournament({ ...newTournament, tournamentType: value })
                      }
                    >
                      <div className="flex items-center space-x-2 border rounded-lg p-3">
                        <RadioGroupItem value="1vs1" id="1vs1" />
                        <Label htmlFor="1vs1" className="flex-1 cursor-pointer flex items-center gap-2">
                          <Swords className="w-4 h-4" />1 vs 1
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-lg p-3">
                        <RadioGroupItem value="team" id="team" />
                        <Label htmlFor="team" className="flex-1 cursor-pointer flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Jamoaviy
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Boshlanish Sanasi</Label>
                      <Input
                        id="startDate"
                        type="datetime-local"
                        value={newTournament.startDate}
                        onChange={(e) => setNewTournament({ ...newTournament, startDate: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endDate">Tugash Sanasi</Label>
                      <Input
                        id="endDate"
                        type="datetime-local"
                        value={newTournament.endDate}
                        onChange={(e) => setNewTournament({ ...newTournament, endDate: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxParticipants">Maksimal Ishtirokchilar</Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      value={newTournament.maxParticipants}
                      onChange={(e) =>
                        setNewTournament({ ...newTournament, maxParticipants: Number.parseInt(e.target.value) })
                      }
                      min="10"
                      max="1000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prize">Mukofot Tavsifi</Label>
                    <Input
                      id="prize"
                      value={newTournament.prizeDescription}
                      onChange={(e) => setNewTournament({ ...newTournament, prizeDescription: e.target.value })}
                      placeholder="masalan, 500,000 so'm va sertifikat"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Bekor qilish
                    </Button>
                    <Button className="bg-battle-green hover:bg-battle-green/90" onClick={handleCreateTournament}>
                      Turnir Yaratish
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="ai" className="space-y-6 mt-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="ai-name">Turnir Nomi</Label>
                      <Input
                        id="ai-name"
                        value={newTournament.name}
                        onChange={(e) => setNewTournament({ ...newTournament, name: e.target.value })}
                        placeholder="masalan, Matematika Chempionati 2024"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ai-description">Tavsif</Label>
                      <Textarea
                        id="ai-description"
                        value={newTournament.description}
                        onChange={(e) => setNewTournament({ ...newTournament, description: e.target.value })}
                        placeholder="Turnir haqida ma'lumot..."
                        rows={2}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="ai-subject">Fan</Label>
                        <Select
                          value={newTournament.subjectId}
                          onValueChange={(value) => setNewTournament({ ...newTournament, subjectId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Fanni tanlang" />
                          </SelectTrigger>
                          <SelectContent>
                            {SUBJECTS.map((subject) => (
                              <SelectItem key={subject} value={subject}>
                                {subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ai-category-select">Kategoriya</Label>
                        <Select
                          value={newTournament.category}
                          onValueChange={(value: "university" | "school") =>
                            setNewTournament({ ...newTournament, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Kategoriyani tanlang" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="university">Universitet</SelectItem>
                            <SelectItem value="school">Maktab</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <AIQuestionGenerator onQuestionsGenerated={handleAIQuestionsGenerated} />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="ai-startDate">Boshlanish Sanasi</Label>
                        <Input
                          id="ai-startDate"
                          type="datetime-local"
                          value={newTournament.startDate}
                          onChange={(e) => setNewTournament({ ...newTournament, startDate: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ai-endDate">Tugash Sanasi</Label>
                        <Input
                          id="ai-endDate"
                          type="datetime-local"
                          value={newTournament.endDate}
                          onChange={(e) => setNewTournament({ ...newTournament, endDate: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Bekor qilish
                      </Button>
                      <Button
                        className="bg-battle-green hover:bg-battle-green/90"
                        onClick={handleCreateTournament}
                        disabled={aiGeneratedQuestions.length === 0}
                      >
                        Turnir Yaratish
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>

        {/* Tournament Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Faol Turnirlar</p>
                  <p className="text-2xl font-bold text-battle-green">
                    {tournaments.filter((t) => t.status === "active").length}
                  </p>
                </div>
                <Play className="w-8 h-8 text-battle-green" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Kutilayotgan</p>
                  <p className="text-2xl font-bold text-battle-blue">
                    {tournaments.filter((t) => t.status === "upcoming").length}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-battle-blue" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Jami Ishtirokchilar</p>
                  <p className="text-2xl font-bold text-battle-purple">
                    {tournaments.reduce((sum, t) => sum + t.participants.length, 0)}
                  </p>
                </div>
                <Users className="w-8 h-8 text-battle-purple" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Jami Turnirlar</p>
                  <p className="text-2xl font-bold">{tournaments.length}</p>
                </div>
                <Trophy className="w-8 h-8 text-battle-yellow" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tournaments List */}
        <div className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">Yuklanmoqda...</p>
              </CardContent>
            </Card>
          ) : tournaments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">Hali turnirlar yo'q</h3>
                <p className="text-muted-foreground">Birinchi turniringizni yarating</p>
              </CardContent>
            </Card>
          ) : (
            tournaments.map((tournament) => (
              <Card key={tournament.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{tournament.name}</h3>
                        <Badge className={getStatusColor(tournament.status)}>
                          {getStatusIcon(tournament.status)}
                          <span className="ml-1">{getStatusText(tournament.status)}</span>
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          {tournament.type === "1vs1" ? <Swords className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                          {tournament.type === "1vs1" ? "1 vs 1" : "Jamoaviy"}
                        </Badge>
                        <Badge variant="outline" className="bg-purple-50">
                          {tournament.category === "university" ? "Universitet" : "Maktab"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Fan:</span> {tournament.subject}
                        </div>
                        <div>
                          <span className="font-medium">Ishtirokchilar:</span> {tournament.participants.length}/
                          {tournament.maxParticipants}
                        </div>
                        <div>
                          <span className="font-medium">Mukofot:</span> {tournament.prizePool || "Belgilanmagan"}
                        </div>
                        <div>
                          <span className="font-medium">Boshlanish:</span>{" "}
                          {new Date(tournament.startDate).toLocaleDateString("uz-UZ")}
                        </div>
                        <div>
                          <span className="font-medium">Tugash:</span>{" "}
                          {new Date(tournament.startDate).toLocaleDateString("uz-UZ")}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-battle-purple hover:text-battle-purple/90 bg-transparent"
                        onClick={() => handleOpenManageUsers(tournament)}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Ishtirokchilar
                      </Button>
                      {tournament.status === "upcoming" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-battle-green hover:text-battle-green/90 bg-transparent"
                          onClick={() => handleUpdateStatus(tournament.id, "active")}
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Boshlash
                        </Button>
                      )}
                      {tournament.status === "active" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 bg-transparent"
                          onClick={() => handleUpdateStatus(tournament.id, "completed")}
                        >
                          <Square className="w-4 h-4 mr-1" />
                          Tugatish
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Manage Users Dialog */}
      <Dialog open={isManageUsersDialogOpen} onOpenChange={setIsManageUsersDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ishtirokchilarni Boshqarish</DialogTitle>
            <DialogDescription>{selectedTournament?.name} turniriga ishtirokchilar qo'shing</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Tanlangan: {selectedUsers.length} / {selectedTournament?.maxParticipants}
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {allUsers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Hali foydalanuvchilar yo'q</p>
              ) : (
                allUsers.map((user) => (
                  <div key={user.id} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-slate-50">
                    <Checkbox
                      id={user.id}
                      checked={selectedUsers.includes(user.id)}
                      onCheckedChange={() => toggleUserSelection(user.id)}
                      disabled={
                        !selectedUsers.includes(user.id) &&
                        selectedUsers.length >= (selectedTournament?.maxParticipants || 0)
                      }
                    />
                    <Label htmlFor={user.id} className="flex-1 cursor-pointer">
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </Label>
                    {user.category && (
                      <Badge variant="outline" className="text-xs">
                        {user.category === "university" ? "Universitet" : "Maktab"}
                      </Badge>
                    )}
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsManageUsersDialogOpen(false)}>
                Bekor qilish
              </Button>
              <Button className="bg-battle-purple hover:bg-battle-purple/90" onClick={handleSaveParticipants}>
                Saqlash
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
