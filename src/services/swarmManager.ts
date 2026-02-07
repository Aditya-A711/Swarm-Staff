import { Effect } from "effect" // Import directly from 'effect'
import { Employee, Task, Allocation } from '../models'

// Pure allocation algorithm expressed as a function returning an Effect
export const allocate = (employees: Employee[], tasks: Task[]) =>
  Effect.sync(() => { // Changed succeedWith -> sync
    // Build a mutable state copy purely within this effect
    const remaining = new Map<string, number>()
    for (const e of employees) remaining.set(e.id, e.capacity)

    // Simple greedy allocation: for each task, find first available employee with skill
    const allocations: Allocation[] = tasks.map((t) => {
      const candidate = employees.find(
        (e) => e.skills.includes(t.requiredSkill) && (remaining.get(e.id) ?? 0) >= 1
      )
      
      if (!candidate) {
        return { taskId: t.id, employeeId: 'unassigned', hoursAssigned: 0 }
      }

      // Note: In a real scenario, you'd want to handle the 'hours' logic more deeply
      const canAssign = Math.min(t.hours, remaining.get(candidate.id) ?? 0)
      remaining.set(candidate.id, (remaining.get(candidate.id) ?? 0) - canAssign)
      
      return { taskId: t.id, employeeId: candidate.id, hoursAssigned: canAssign }
    })

    return allocations
  })

export default { allocate }