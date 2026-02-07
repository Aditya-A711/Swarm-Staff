import { Effect } from "effect"

export const succeed = Effect.succeed
export const fail = Effect.fail
export const runPromise = Effect.runPromise

// FIX: provideLayer is now just Effect.provide
export const provide = Effect.provide 

// Small helpers for composition
export const map = Effect.map
export const flatMap = Effect.flatMap

export default Effect