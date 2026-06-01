const INDEXNOW_HOST = 'www.ironvolume.com'
const INDEXNOW_KEY = process.env.INDEXNOW_KEY ?? 'b7e4f2a1c8d39052e6f1a0b3d7c49812'
const KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`

/**
 * Submit URLs to IndexNow (Bing, Yandex, Seznam, Naver, Yep).
 * Returns the HTTP status code. Non-2xx responses are handled gracefully.
 * Only call this explicitly (script or API route) — never at module top level.
 */
export async function submitUrls(urlList: string[]): Promise<number> {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: INDEXNOW_HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  })
  return res.status
}
