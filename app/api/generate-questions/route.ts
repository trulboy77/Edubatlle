import { generateText } from "ai"

export async function POST(request: Request) {
  try {
    const { subject, category, questionCount } = await request.json()

    if (!subject || !category || !questionCount) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    const categoryLevel = category === "university" ? "universitet darajasida" : "maktab darajasida"

    const prompt = `${subject} fanidan ${categoryLevel} ${questionCount} ta test savoli yarating. 
    
Har bir savol uchun:
- Savol matni
- 4 ta javob varianti (A, B, C, D)
- To'g'ri javob (A, B, C yoki D)

JSON formatida qaytaring:
{
  "questions": [
    {
      "question": "Savol matni",
      "options": ["Variant A", "Variant B", "Variant C", "Variant D"],
      "correct": 0
    }
  ]
}

To'g'ri javob indeksi 0-3 oralig'ida bo'lishi kerak (0=A, 1=B, 2=C, 3=D).`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: prompt,
      temperature: 0.7,
    })

    // Parse the AI response
    let questions
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        questions = parsed.questions
      } else {
        throw new Error("No JSON found in response")
      }
    } catch (parseError) {
      console.error("[v0] Error parsing AI response:", parseError)
      return Response.json({ error: "Failed to parse AI response" }, { status: 500 })
    }

    return Response.json({ questions })
  } catch (error) {
    console.error("[v0] Error generating questions:", error)
    return Response.json({ error: "Failed to generate questions" }, { status: 500 })
  }
}
