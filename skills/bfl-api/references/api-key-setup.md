---
name: api-key-setup
description: How to obtain and configure a BFL API key
---

# API Key Setup

> **Important:** Always verify your API key before attempting image generation. Missing or invalid keys result in "Not authenticated" errors.

## Quick Validation

Run this first to check if your key is configured. It only reports whether the variable is set and never prints its value:

```bash
# Check if key is set (does not reveal the key)
[ -z "$BFL_API_KEY" ] && echo "Error: BFL_API_KEY not set" || echo "OK: Key configured"
```

> **Never** use `echo $BFL_API_KEY`, `env`, `printenv`, or `cat .env` to check the key: the output ends up in the agent's context and exposes the secret.

If not set, follow the steps below.

## Get a Key

1. Go to **https://dashboard.bfl.ai/get-started**
2. Click **"Create Key"**
3. Select organization (ask user if multiple options)
4. Copy the key (starts with `bfl_`)

## For Agents Making Direct API Calls

When `BFL_API_KEY` is not set in the current session:

1. **Check for existing `.env`** (quiet mode, prints nothing but the verdict):
   ```bash
   grep -q '^BFL_API_KEY=' .env 2>/dev/null && echo "Found in .env" || echo "Not in .env"
   ```

2. **If found, export it** (the value is never printed):
   ```bash
   export BFL_API_KEY=$(grep '^BFL_API_KEY=' .env | cut -d '=' -f2-)
   ```

3. **If not found, ask the user** for their key:
   > "I need a BFL API key to generate images. Please:
   > 1. Go to https://dashboard.bfl.ai/get-started
   > 2. Click 'Create Key' and copy it
   > 3. Paste it here"

4. **Save and export**:
   ```bash
   echo 'BFL_API_KEY=bfl_provided_key' >> .env
   echo '.env' >> .gitignore
   export BFL_API_KEY=bfl_provided_key
   ```

Now `$BFL_API_KEY` is available for direct curl/API calls in the session.
