import { NextResponse } from 'next/server'
import { z } from 'zod'
import { workoutErrorResponse } from '@/lib/apiResponses'
import { WorkoutValidationError } from '@/lib/hyroxWorkoutGenerator'
import { getFeedbackDatabaseId, getNotionClient } from '@/lib/notion'

const feedbackSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320),
  feedback: z.string().min(1).max(5000),
})

export async function POST(request: Request) {
  try {
    // Bad JSON propagates as SyntaxError → workoutErrorResponse routes to 400 PARSE_ERROR.
    // Bad shape becomes a WorkoutValidationError → 400 VALIDATION_ERROR.
    const body = await request.json()
    const parsed = feedbackSchema.safeParse(body)
    if (!parsed.success) {
      throw new WorkoutValidationError('Invalid feedback submission')
    }
    const { name, email, feedback } = parsed.data

    const notion = getNotionClient()
    const response = await notion.pages.create({
      parent: { database_id: getFeedbackDatabaseId() },
      properties: {
        Name: { title: [{ text: { content: name } }] },
        Email: { email },
        Feedback: {
          type: 'rich_text',
          rich_text: [{ type: 'text', text: { content: feedback } }],
        },
        Status: { status: { name: 'New' } },
        Date: { date: { start: new Date().toISOString() } },
        Application: { select: { name: 'BET' } },
      },
    })

    return NextResponse.json({
      success: true,
      pageId: response.id,
      message: 'Feedback submitted successfully',
    })
  } catch (err) {
    return workoutErrorResponse(err, 'submit feedback')
  }
}
