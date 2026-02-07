import * as Effect from '@effect/io/Effect'
import DatabaseService from '../services/Database'
import LLMService from '../services/LLM'
import type { EmployeeProfile, Bid, Task } from '../types/domain'

export const negotiateTask = (taskDescription: string) =>
  Effect.gen(function*($) {
    // Build a minimal Task object for bidding
    const task: Task = {
      id: `t-${Date.now()}`,
      description: taskDescription,
      requiredSkills: [],
      minConfidence: 0
    }

    // 1) Fetch employees
    const employees = yield* $(DatabaseService.getEmployees)

    // 2) Ask every employee's agent (LLM) in parallel
    const results = yield* $(
      Effect.forEach(employees, { concurrency: 'unbounded' }, (emp: EmployeeProfile) =>
        Effect.map(LLMService.generateBid(task, emp), (b) => ({ emp, bid: b }))
      )
    )

    // 3) Filter only actual bids
    const valid = results.filter((r) => r.bid !== null) as Array<{ emp: EmployeeProfile; bid: Bid }>

    if (valid.length === 0) return [] as string[]

    // helper: compute max skill confidence for an employee
    const maxConfidence = (emp: EmployeeProfile) => {
      const vals = Object.values(emp.skills || {})
      if (vals.length === 0) return 0
      return Math.max(...vals.map((s: any) => s.confidence ?? 0))
    }

    // 4) Select best bid by employee confidence (tie-breaker: higher hoursBid)
    const best = valid.reduce((bestSoFar, cur) => {
      const a = maxConfidence(cur.emp)
      const b = maxConfidence(bestSoFar.emp)
      if (a > b) return cur
      if (a === b) return cur.bid.hoursBid > bestSoFar.bid.hoursBid ? cur : bestSoFar
      return bestSoFar
    }, valid[0])

    // 5) Persist the chosen bid into the employee's pendingBids
    yield* $(
      DatabaseService.updateEmployee(best.emp.id, (prev) => ({ ...prev, pendingBids: [...prev.pendingBids, best.bid] }))
    )

    // Return all agent reasonings for logging/inspection
    const logs = valid.map((v) => v.bid.agentReasoning)
    return logs
  })

export default negotiateTask
