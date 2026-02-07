import { NextRequest } from 'next/server'
import * as Effect from '@effect/io/Effect'
import CalendarService from '../../../src/services/Calendar'
import DatabaseService from '../../../src/services/Database'
import completeProject from '../../../src/logic/evolution'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { employeeId, bid } = body

    // 1) load employee to get calendarId
    const employees = await Effect.runPromise(DatabaseService.getEmployees)
    const emp = employees.find((e: any) => e.id === employeeId)
    if (!emp) return new Response(JSON.stringify({ error: 'employee not found' }), { status: 404 })

    // 2) Book calendar slot (use now as start)
    const startTime = new Date().toISOString()
    await Effect.runPromise(CalendarService.bookProjectSlot(emp.calendarId, bid.taskName, startTime))

    // 3) Move bid from pending to completedProjects
    await Effect.runPromise(
      DatabaseService.updateEmployee(employeeId, (prev: any) => {
        const pending = (prev.pendingBids || []).filter((p: any) => p.taskId !== bid.taskId)
        const completed = [...(prev.completedProjects || []), bid.taskName]
        return { ...prev, pendingBids: pending, completedProjects: completed }
      })
    )

    // 4) Apply evolution (increment experience/confidence)
    const taskForEvolution = { id: bid.taskId, description: bid.taskName, requiredSkills: [], minConfidence: 0 }
    await Effect.runPromise(completeProject(employeeId, taskForEvolution))

    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
}
