import { NextRequest } from 'next/server'
import DatabaseService from '../../../../src/services/Database'
import * as Effect from '@effect/io/Effect'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const employees = await Effect.runPromise(DatabaseService.getEmployees)
    const emp = employees.find((e: any) => e.id === id)
    if (!emp) return new Response(JSON.stringify({ error: 'not found' }), { status: 404 })
    return new Response(JSON.stringify({ employee: emp }), { status: 200 })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
}
