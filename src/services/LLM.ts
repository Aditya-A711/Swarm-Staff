import { Effect, Schedule } from "effect";
import OpenAI from 'openai';
import type { Bid, Task, EmployeeProfile } from '../types/domain';

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

export const LLMService = {
  generateBid: (task: Task, profile: EmployeeProfile) =>
    Effect.gen(function* (_) {
      
      const prompt = `
        You are an autonomous AI agent representing ${profile.name} (${profile.role}).
        Skills: ${JSON.stringify(profile.skills)}
        
        TASK TO ANALYZE:
        ID: ${task.id}
        Description: ${task.description}
        Required: ${task.requiredSkills.join(', ')}
        Threshold: ${task.minConfidence}

        INSTRUCTIONS:
        1. Evaluate if ${profile.name} is a match based on skill confidence vs threshold.
        2. If YES: Create a bid.
        3. If NO: Set "noBid" to true.

        Return ONLY a JSON object.
      `;

      const call = () =>
        client.chat.completions.create({
          model: 'llama3-70b-8192', // Groq's workhorse
          messages: [
            { role: 'system', content: 'You are a professional resource coordinator. Respond only in valid JSON.' },
            { role: 'user', content: prompt }
          ],
          response_format: { type: "json_object" } // FORCES Groq to return valid JSON
        });

      // Wrap the promise and add an exponential retry schedule
      const response = yield* _(
        Effect.tryPromise({
          try: call,
          catch: (error) => new Error(`Groq API Error: ${error}`)
        }),
        Effect.retry(Schedule.exponential("1 seconds").pipe(Schedule.compose(Schedule.recurs(3))))
      );

      const content = response.choices[0]?.message?.content;
      if (!content) return yield* _(Effect.fail(new Error("Empty LLM response")));

      // Logic for parsing and handling the "No Bid" scenario
      return yield* _(
        Effect.try({
          try: () => {
            const parsed = JSON.parse(content);
            if (parsed.noBid) return null;
            return {
              ...parsed,
              status: "pending",
              agentReasoning: parsed.agentReasoning || "Matches skill requirements."
            } as Bid;
          },
          catch: (e) => new Error(`JSON Parse Error: ${e}`)
        })
      );
    })
};

export default LLMService;