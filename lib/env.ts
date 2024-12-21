export function validateEnv() {
  const requiredEnvVars = [
    'DATABASE_ID',
    'NOTION_API_KEY',
  ]

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`)
    }
  }
}
