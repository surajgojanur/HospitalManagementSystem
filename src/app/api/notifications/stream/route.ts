import { apiUser } from '@/lib/api'
import { subscribeToAppointments } from '@/lib/events'
import { deskRoles } from '@/lib/roles'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const user = await apiUser(deskRoles)
  if (user instanceof Response) return user
  const encoder = new TextEncoder()
  let disconnect: () => void = () => {}
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false
      function send(message: string) {
        if (closed) return
        // A stalled browser should reconnect instead of building up queued events.
        if ((controller.desiredSize ?? 0) <= 0) {
          disconnect()
          return
        }
        try {
          controller.enqueue(encoder.encode(message))
        } catch {
          disconnect()
        }
      }
      const unsubscribe = subscribeToAppointments((event) =>
        send('event: appointment-changed\ndata: ' + JSON.stringify(event) + '\n\n'),
      )
      const heartbeat = setInterval(() => send(': heartbeat\n\n'), 15_000)
      // Require a periodic fresh session check even if the connection stays open.
      const reconnect = setTimeout(() => disconnect(), 5 * 60_000)
      disconnect = () => {
        if (closed) return
        closed = true
        clearInterval(heartbeat)
        clearTimeout(reconnect)
        unsubscribe()
        request.signal.removeEventListener('abort', disconnect)
        try { controller.close() } catch { /* Already cancelled by the browser. */ }
      }
      request.signal.addEventListener('abort', disconnect, { once: true })
      if (request.signal.aborted) disconnect()
      else send('retry: 3000\n: connected\n\n')
    },
    cancel() { disconnect() },
  })
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'private, no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  })
}
