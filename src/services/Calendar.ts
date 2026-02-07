import * as Effect from 'effect/Effect'
import { google } from 'googleapis'
import path from 'path'

export const CalendarService = {
  bookProjectSlot: (calendarId: string, taskName: string, startTime: string) =>
    Effect.gen(function* (_) {
      
      // 1. Point to your JSON file (the one you put in /auth)
      const KEY_PATH = path.join(process.cwd(), 'auth', 'google-credentials.json');

      // 2. Initialize the Auth Client using the JSON file
      // This handles the 'Login' automatically without needing a browser
      const auth = new google.auth.GoogleAuth({
        keyFile: KEY_PATH,
        scopes: ['https://www.googleapis.com/auth/calendar.events'],
      });

      const calendar = google.calendar({ version: 'v3', auth });

      // 3. Setup Times
      const start = new Date(startTime);
      const end = new Date(start.getTime() + 60 * 60 * 1000); // 1-hour duration

      const eventBody = {
        summary: `🐝 Swarm: ${taskName}`,
        description: 'Scheduled by SwarmStaff AI Agent.',
        start: { dateTime: start.toISOString(), timeZone: 'UTC' },
        end: { dateTime: end.toISOString(), timeZone: 'UTC' },
        colorId: '5', // Yellow for "Tentative/AI Proposed"
        status: 'confirmed', // Set to confirmed so it shows up clearly
      };

      // 4. Wrap the Promise in an Effect
      const insertEvent = yield* _(
        Effect.tryPromise({
          try: () => calendar.events.insert({
            calendarId: calendarId, // This should be your gmail address
            requestBody: eventBody,
          }),
          catch: (error) => new Error(`Google Calendar API Failure: ${error}`)
        })
      );

      return insertEvent.data;
    })
};