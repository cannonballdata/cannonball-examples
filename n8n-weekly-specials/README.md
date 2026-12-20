# n8n: this week's specials by email

Every Wednesday at 8am: this week's Coles and Woolworths specials in your state, biggest discount first, as one email. One request a week, well inside any plan's limits.

1. In n8n: **Credentials > Add credential > Header Auth**. Name it `Cannonball API key`; header name `X-Api-Key`; value your key (a free API key from https://app.cannonballdata.com/api-key works). The key lives in the credential, never in a node.
2. **Workflows > Import from file**: `weekly-specials.json`.
3. Open **Cannonball specials** and pick the credential. Change `state` (NSW, VIC, QLD, SA, WA, TAS, ACT, NT) and `chain` if you like. To narrow it, add `category` with a path from `GET /v1/categories` (e.g. `Pantry`).
4. Click **Run it now** to see the list in **Write the list**.
5. Enable **Send Email**, pick your SMTP credential and set the addresses (or swap it for Gmail, Slack or Telegram). Activate the workflow.

The email ends with "Data: Cannonball (cannonballdata.com)", the attribution line every key asks you to keep wherever you show the data.

Errors: `401 missing_key` means the node isn't using the credential, or the header name isn't exactly `X-Api-Key`. `400 key_in_url` means the key was added as a query parameter: move it to the credential.

Docs: https://cannonballdata.com/docs (quickstart: https://cannonballdata.com/docs/quickstart, tutorials: https://cannonballdata.com/docs/tutorials).
