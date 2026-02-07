import { NextRequest } from 'next/server'
import negotiateTask from '../../../src/logic/swarm'
import * as Effect from '@effect/io/Effect'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const taskDescription = body?.taskDescription ?? ''

    const effect = negotiateTask(taskDescription)
    const result = await Effect.runPromise(effect)

    return new Response(JSON.stringify({ result }), { status: 200 })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return new Response(JSON.stringify({ error: message }), { status: 500 })
  }
}
