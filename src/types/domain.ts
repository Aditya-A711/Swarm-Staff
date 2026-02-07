import { Schema as S } from "@effect/schema"

// ... (SkillSchema, BidSchema, TaskSchema remain the same) ...
export const SkillSchema = S.Struct({
  name: S.String,
  confidence: S.Number,
  experiencePoints: S.Number
})

// ... (BidSchema remains the same) ...
export const BidStatusSchema = S.Union(
  S.Literal('pending'),
  S.Literal('accepted'),
  S.Literal('rejected')
)

export const BidSchema = S.Struct({
  taskId: S.String,
  taskName: S.String,
  agentReasoning: S.String,
  hoursBid: S.Number,
  status: BidStatusSchema
})

// ... (TaskSchema remains the same) ...
export const TaskSchema = S.Struct({
  id: S.String,
  description: S.String,
  requiredSkills: S.Array(S.String),
  minConfidence: S.Number
})


// --- THE FIX IS HERE ---

export const RoleSchema = S.Union(
  S.Literal('Junior'),
  S.Literal('Senior'),
  S.Literal('Lead')
)

export const EmployeeProfileSchema = S.Struct({
  id: S.String,
  name: S.String,
  role: RoleSchema,
  
  // FIX: S.Record now takes an object { key: ..., value: ... }
  skills: S.Record({ key: S.String, value: SkillSchema }), 
  
  calendarId: S.String,
  pendingBids: S.Array(BidSchema),
  completedProjects: S.Array(S.String)
})

// --- Type Exports (Optional: You can infer these!) ---
// Pro-Tip: Instead of writing types manually, infer them from the Schema to keep them in sync.

export type Skill = S.Schema.Type<typeof SkillSchema>
export type Bid = S.Schema.Type<typeof BidSchema>
export type Task = S.Schema.Type<typeof TaskSchema>
export type EmployeeProfile = S.Schema.Type<typeof EmployeeProfileSchema>

export default {
  SkillSchema,
  BidSchema,
  TaskSchema,
  EmployeeProfileSchema
}