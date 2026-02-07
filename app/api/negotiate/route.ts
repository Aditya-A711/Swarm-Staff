import { NextRequest } from 'next/server'
import negotiateTask from '../../../src/logic/swarm'
import * as Effect from '@effect/io/Effect'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const taskDescription = body.taskDescription ?? ''

    const effect = negotiateTask(taskDescription)
    const logs = await Effect.runPromise(effect)

    return new Response(JSON.stringify({ logs }), { status: 200 })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
}
