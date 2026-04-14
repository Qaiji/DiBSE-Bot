# Discord Event Import Bot

This bot extracts meeting data from a Sakai table and creates Discord scheduled events from it.

## Setup

1. Install dependencies with `npm install`.
2. Create a local `.env` from `.env.example`.
3. Fill in your Discord app and bot values.
4. Register commands with `npm run register-commands`.
5. Start the bot with `npm run start`.

## Commands

### `/extract`

Use this command with:

- `lecture_name`
- `full_lecture_name`
- `lecture_link`
- either pasted HTML or an uploaded HTML file

The HTML input should be the meeting table from the Sakai website. The command extracts the rows, applies the time normalization rules, and returns a `meetings.json` file.

### `/import`

Use this command with the `meetings.json` output from `/extract`.

The bot will:

1. show a preview
2. let you approve or cancel
3. create one external Discord scheduled event per meeting after approval

### `/clear`

Deletes all scheduled events in the current Discord server.

## Notes

- Events are created as Discord external scheduled events.
- The event link comes from `lecture_link`.
- The event description comes from `full_lecture_name`.
- Meetings without an open date or close date are ignored.
- If an extracted open time is exactly `18:00:00`, it is changed to `17:45:00`.
