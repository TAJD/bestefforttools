import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getFeedbackDatabaseId, getNotionClient } from '@/lib/notion'

const feedbackSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320),
  feedback: z.string().min(1).max(5000),
})

export async function POST(request: Request) {
  const parsed = feedbackSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request', issues: parsed.error.flatten() },
      { status: 400 }
    )
  }
  const { name, email, feedback } = parsed.data

  try {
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
  } catch (error) {
    console.error('Feedback submission failed:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : undefined,
    })

    return NextResponse.json({ error: 'Failed to submit feedback' }, { status: 500 })
  }
}
