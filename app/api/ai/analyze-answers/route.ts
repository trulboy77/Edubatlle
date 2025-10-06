import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { createOpenRouter } from "@openrouter/ai-sdk-provider"

export async function POST(req: Request) {
  try {
    const { questions, userAnswers, subject } = await req.json()

    if (!questions || !userAnswers || !subject) {
      return Response.json({ error: "Questions, userAnswers, and subject are required" }, { status: 400 })
    }

    // Find incorrect answers
    const incorrectAnswers = questions
      .map((q: any, index: number) => ({
        question: q.question,
        correctAnswer: q.options[q.correct],
        userAnswer: q.options[userAnswers[index]],
        explanation: q.explanation,
        isCorrect: userAnswers[index] === q.correct,
      }))
      .filter((item: any) => !item.isCorrect)

    if (incorrectAnswers.length === 0) {
      return Response.json({
        analysis: "Ajoyib! Siz barcha savollarga to'g'ri javob berdingiz. Davom eting!",
        incorrectCount: 0,
        suggestions: [],
      })
    }

    const apiKey = process.env.OPENAI_API_KEY
    let model

    if (!apiKey) {
      // Use AI Gateway if no API key is provided
      model = "openai/gpt-4o"
    } else if (apiKey.startsWith("sk-or-")) {
      // OpenRouter API key detected
      const openrouter = createOpenRouter({ apiKey })
      model = openrouter("openai/gpt-4o")
    } else {
      // OpenAI API key
      model = openai("gpt-4o", { apiKey })
    }

    // Generate analysis using AI
    const analysisPrompt = `
${subject} fanidan test natijalari tahlili:

Noto'g'ri javoblar:
${incorrectAnswers
  .map(
    (item: any, i: number) => `
${i + 1}. Savol: ${item.question}
   To'g'ri javob: ${item.correctAnswer}
   Foydalanuvchi javobi: ${item.userAnswer}
   Tushuntirish: ${item.explanation}
`,
  )
  .join("\n")}

Iltimos, quyidagilarni taqdim eting:
1. Umumiy tahlil (nima uchun bu xatolar yuz bergan bo'lishi mumkin)
2. Har bir noto'g'ri javob uchun batafsil tushuntirish
3. O'quvchiga yaxshilash uchun 3-5 ta aniq tavsiya

Javobni o'zbek tilida va tushunarli tilda bering.
`

    const { text } = await generateText({
      model,
      prompt: analysisPrompt,
      maxOutputTokens: 2000,
      temperature: 0.7,
    })

    return Response.json({
      analysis: text,
      incorrectCount: incorrectAnswers.length,
      incorrectAnswers: incorrectAnswers,
    })
  } catch (error) {
    console.error("[v0] Error analyzing answers:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to analyze answers"
    return Response.json(
      {
        error:
          "AI xizmati mavjud emas. Iltimos, OPENAI_API_KEY environment variable qo'shing (OpenAI yoki OpenRouter API key).",
        details: errorMessage,
      },
      { status: 500 },
    )
  }
}
