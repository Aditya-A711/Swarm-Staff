import { NextRequest } from 'next/server'
import { allocate } from '../../../src/services/swarmManager'
import { Effect } from "effect"

export async function POST(request: NextRequest) {
  const body = await request.json()

  // Run the allocation effect and return the result
  try {
    const effect = allocate(body.employees ?? [], body.tasks ?? [])
    const result = await Effect.runPromise(effect)
    return new Response(JSON.stringify({ allocations: result }), { status: 200 })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
}
