import { Schema as S} from "@effect/schema"

export interface CalendarEvent {
  id: string
  title: string
  start: string // ISO
  end: string // ISO
}

export const CalendarEventSchema = S.Struct({
  id: S.String,
  title: S.String,
  start: S.String,
  end: S.String
})

export interface Employee {
  id: string
  name: string
  skills: string[]
  capacity: number // available hours per period
  calendar: CalendarEvent[]
}

export const EmployeeSchema = S.Struct({
  id: S.String,
  name: S.String,
  skills: S.Array(S.String),
  capacity: S.Number,
  calendar: S.Array(CalendarEventSchema)
})

export interface Task {
  id: string
  title: string
  requiredSkill: string
  hours: number
}

export const TaskSchema = S.Struct({
  id: S.String,
  title: S.String,
  requiredSkill: S.String,
  hours: S.Number
})

export interface Allocation {
  taskId: string
  employeeId: string
  hoursAssigned: number
}

export const AllocationSchema = S.Struct({
  taskId: S.String,
  employeeId: S.String,
  hoursAssigned: S.Number
})

export const AllocationRequestSchema = S.Struct({
  employees: S.Array(EmployeeSchema),
  tasks: S.Array(TaskSchema)
})

export type AllocationRequest = {
  employees: Employee[]
  tasks: Task[]
}
