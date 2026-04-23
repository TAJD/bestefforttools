import { Client } from '@notionhq/client'

let client: Client | null = null

export function getNotionClient(): Client {
  const apiKey = process.env.NOTION_API_KEY
  if (!apiKey) {
    throw new Error('NOTION_API_KEY is not set')
  }
  if (!client) {
    client = new Client({ auth: apiKey })
  }
  return client
}

export function getFeedbackDatabaseId(): string {
  const id = process.env.DATABASE_ID
  if (!id) {
    throw new Error('DATABASE_ID is not set')
  }
  return id
}
