import { Client } from '@notionhq/client'
import { NextResponse } from 'next/server'

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
})

export async function POST(request: Request) {
  try {
    console.log('Received feedback request');
    
    const body = await request.json();
    console.log('Request body:', {
      name: body.name,
      email: body.email,
      feedbackLength: body?.feedback?.length,
    });

    const { name, email, feedback } = body;
    
    // Validate request data
    if (!name || !email || !feedback) {
      console.error('Missing required fields:', { name: !!name, email: !!email, feedback: !!feedback })
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    const response = await notion.pages.create({
      parent: {
        database_id: process.env.DATABASE_ID!,
      },
      properties: {
        Name: {
          title: [
            {
              text: {
                content: name,
              },
            },
          ],
        },
        Email: {
          email: email,
        },
        Feedback: {
          type: "rich_text",
          rich_text: [
            {
              type: "text",
              text: {
                content: feedback,
              },
            },
          ],
        },
        Status: {
          status: {
            name: 'New',
          },
        },
        Date: {
          date: {
            start: new Date().toISOString(),
          },
        },
        Application: {
            select: {
                name: 'BET',
            }
        }
      },
    })

    return NextResponse.json({ 
      success: true, 
      pageId: response.id,
      message: 'Feedback submitted successfully'
    });

  } catch (error) {
    console.error('Detailed error in feedback submission:', {
      error: error instanceof Error ? {
        message: error.message,
        stack: error.stack,
        name: error.name
      } : error,
      notionKey: process.env.NOTION_API_KEY?.slice(0, 4) + '...',
      databaseId: process.env.DATABASE_ID
    })

    return NextResponse.json(
      { 
        error: 'Failed to submit feedback',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
