const notFound = {
  async fetch(request, env) {
    const page = await env.ASSETS.fetch(new URL('/404', request.url))
    const headers = new Headers(page.headers)
    headers.set('Cache-Control', 'no-store')
    return new Response(page.body, { status: 404, headers })
  },
}

export default notFound
