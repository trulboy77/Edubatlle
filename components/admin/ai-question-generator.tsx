"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sparkles, Loader2, Check, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { SUBJECTS } from "@/lib/subjects"

interface GeneratedQuestion {
  question: string
  options: string[]
  correct: number
  explanation: string
}

interface AIQuestionGeneratorProps {
  onQuestionsGenerated: (questions: GeneratedQuestion[]) => void
  initialSubject?: string
  initialCategory?: "university" | "school"
}

export function AIQuestionGenerator({
  onQuestionsGenerated,
  initialSubject,
  initialCategory,
}: AIQuestionGeneratorProps) {
  const { toast } = useToast()
  const [isGenerating, setIsGenerating] = useState(false)
  const [subject, setSubject] = useState(initialSubject || "")
  const [difficulty, setDifficulty] = useState("medium")
  const [category, setCategory] = useState<"university" | "school">(initialCategory || "university")
  const [count, setCount] = useState(10)
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([])

  const handleGenerate = async () => {
    if (!subject) {
      toast({
        title: "Xatolik",
        description: "Iltimos, fanni tanlang",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    try {
      console.log("[v0] Generating questions with params:", { subject, difficulty, count, category })

      const response = await fetch("/api/ai/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, difficulty, count, category }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to generate questions")
      }

      const data = await response.json()
      console.log("[v0] Questions generated successfully:", data.questions.length)
      setGeneratedQuestions(data.questions)

      toast({
        title: "Muvaffaqiyatli!",
        description: `${data.questions.length} ta savol yaratildi`,
      })
    } catch (error) {
      console.error("[v0] Error generating questions:", error)
      toast({
        title: "Xatolik",
        description: error instanceof Error ? error.message : "Savollarni yaratishda xatolik yuz berdi",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleUseQuestions = () => {
    onQuestionsGenerated(generatedQuestions)
    setGeneratedQuestions([])
    toast({
      title: "Qo'shildi",
      description: "Savollar testga qo'shildi",
    })
  }

  return (
    <Card className="border-2 border-battle-purple/20 bg-gradient-to-br from-purple-50/50 to-blue-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-battle-purple" />
          Sun'iy Intellekt bilan Savollar Yaratish
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ai-subject">Fan</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger id="ai-subject">
                <SelectValue placeholder="Fanni tanlang" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((subj) => (
                  <SelectItem key={subj} value={subj}>
                    {subj}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-category">Kategoriya</Label>
            <Select value={category} onValueChange={(value: "university" | "school") => setCategory(value)}>
              <SelectTrigger id="ai-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="university">Universitet</SelectItem>
                <SelectItem value="school">Maktab</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-difficulty">Qiyinlik darajasi</Label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger id="ai-difficulty">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Oson</SelectItem>
                <SelectItem value="medium">O'rtacha</SelectItem>
                <SelectItem value="hard">Qiyin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-count">Savollar soni</Label>
            <Input
              id="ai-count"
              type="number"
              min="5"
              max="50"
              value={count}
              onChange={(e) => setCount(Number.parseInt(e.target.value))}
            />
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={isGenerating || !subject}
          className="w-full bg-battle-purple hover:bg-battle-purple/90"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Yaratilmoqda...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Savollar Yaratish
            </>
          )}
        </Button>

        {generatedQuestions.length > 0 && (
          <div className="space-y-4 mt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Yaratilgan savollar ({generatedQuestions.length})</h3>
              <Button onClick={handleUseQuestions} className="bg-battle-green hover:bg-battle-green/90">
                <Check className="w-4 h-4 mr-2" />
                Savollarni Ishlatish
              </Button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {generatedQuestions.map((q, index) => (
                <Card key={index} className="bg-white">
                  <CardContent className="p-4">
                    <div className="font-medium mb-2">
                      {index + 1}. {q.question}
                    </div>
                    <div className="space-y-1 text-sm">
                      {q.options.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          className={`flex items-center gap-2 ${
                            optIndex === q.correct ? "text-battle-green font-medium" : "text-muted-foreground"
                          }`}
                        >
                          {optIndex === q.correct ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <X className="w-4 h-4 opacity-30" />
                          )}
                          {String.fromCharCode(65 + optIndex)}. {option}
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground italic">Tushuntirish: {q.explanation}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
