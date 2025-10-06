import { z } from "zod"

const questionsSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().describe("The question text in Uzbek"),
        options: z.array(z.string()).length(4).describe("Four answer options in Uzbek"),
        correct: z.number().min(0).max(3).describe("Index of the correct answer (0-3)"),
        explanation: z.string().describe("Brief explanation of the correct answer in Uzbek"),
      }),
    )
    .min(5)
    .max(50),
})

export async function POST(req: Request) {
  try {
    const { subject, difficulty, count, category } = await req.json()

    console.log("[v0] Generate questions request:", { subject, difficulty, count, category })

    if (!subject || !difficulty || !count) {
      return Response.json({ error: "Subject, difficulty, and count are required" }, { status: 400 })
    }

    const categoryText = category === "university" ? "universitet darajasida" : "maktab darajasida"

    const apiKey =
      process.env.OPENAI_API_KEY || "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"

    if (!apiKey) {
      console.error("[v0] No API key found")
      return Response.json(
        {
          error:
            "AI xizmati mavjud emas. Iltimos, OPENAI_API_KEY environment variable qo'shing (OpenAI yoki OpenRouter API key).",
          details: "No API key configured",
        },
        { status: 500 },
      )
    }

    console.log("[v0] Using OpenRouter API directly")

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://edubattle.uz",
        "X-Title": "EduBattle Platform",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `Siz ${subject} fanidan test savollari yaratuvchi mutaxassiz. Savollar ${categoryText} bo'lishi kerak va ${difficulty} darajasida bo'lishi kerak. Barcha savollar va javoblar O'ZBEK TILIDA bo'lishi shart. Javobni faqat JSON formatida bering.`,
          },
          {
            role: "user",
            content: `${subject} fanidan ${count} ta test savoli yarating. Har bir savol 4 ta javob variantiga ega bo'lishi kerak va faqat bittasi to'g'ri bo'lishi kerak. Savollar ${difficulty} darajasida va ${categoryText} bo'lishi kerak. Har bir savol uchun qisqa tushuntirish ham bering. MUHIM: Barcha savollar, javoblar va tushuntirishlar O'ZBEK TILIDA bo'lishi kerak.

Javobni quyidagi JSON formatida bering:
{
  "questions": [
    {
      "question": "Savol matni",
      "options": ["A variant", "B variant", "C variant", "D variant"],
      "correct": 0,
      "explanation": "Tushuntirish"
    }
  ]
}`,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("[v0] OpenRouter API error:", errorData)
      throw new Error(errorData.error?.message || "OpenRouter API request failed")
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      throw new Error("No content in response")
    }

    const parsedContent = JSON.parse(content)
    const result = questionsSchema.parse(parsedContent)

    console.log("[v0] Successfully generated", result.questions.length, "questions")

    return Response.json({ questions: result.questions })
  } catch (error) {
    console.error("[v0] Error generating questions:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to generate questions"
    return Response.json(
      {
        error: "Savollarni yaratishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
        details: errorMessage,
      },
      { status: 500 },
    )
  }
}
