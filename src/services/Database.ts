import { Effect } from "effect"
import fs from 'node:fs/promises'
import path from 'node:path'
import type { EmployeeProfile } from '../types/domain'

const filePath = path.join(process.cwd(), 'src', 'data', 'employees.json')

export const DatabaseService = {
  getEmployees: Effect.tryPromise(() =>
    fs.readFile(filePath, 'utf-8').then((s) => JSON.parse(s) as EmployeeProfile[])
  ),

  updateEmployee: (id: string, updateFn: (e: EmployeeProfile) => EmployeeProfile) =>
    Effect.flatMap(
      Effect.tryPromise(() => fs.readFile(filePath, 'utf-8').then((s) => JSON.parse(s) as EmployeeProfile[])),
      (employees) => {
        const idx = employees.findIndex((e) => e.id === id)
        if (idx === -1) return Effect.fail(new Error(`Employee ${id} not found`))

        const updated = [...employees]
        updated[idx] = updateFn(updated[idx])

        return Effect.flatMap(
          Effect.tryPromise(() => fs.writeFile(filePath, JSON.stringify(updated, null, 2), 'utf-8')),
          () => Effect.succeed(updated[idx])
        )
      }
    )
}

export default DatabaseService
