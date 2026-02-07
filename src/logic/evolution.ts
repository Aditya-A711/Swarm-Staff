import * as Effect from '@effect/io/Effect'
import DatabaseService from '../services/Database'
import type { Task, EmployeeProfile } from '../types/domain'

export const completeProject = (employeeId: string, task: Task) =>
  Effect.gen(function*($) {
    const updated = yield* $(
      DatabaseService.updateEmployee(employeeId, (prev: EmployeeProfile) => {
        const skills = { ...prev.skills }

        for (const skillName of task.requiredSkills ?? []) {
          const existing = skills[skillName]
          if (existing) {
            const newExp = existing.experiencePoints + 100
            const newConf = Math.min(1.0, existing.confidence + 0.05)
            skills[skillName] = { ...existing, experiencePoints: newExp, confidence: newConf }
          } else {
            skills[skillName] = { name: skillName, experiencePoints: 100, confidence: 0.2 }
          }
        }

        const completedProjects = [...(prev.completedProjects || []), task.id || task.description]

        return { ...prev, skills, completedProjects }
      })
    )

    return updated
  })

export default completeProject
