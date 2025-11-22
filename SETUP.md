# Quick Start Guide

## Installation Steps

### Step 1: Get OpenAI API Key
1. Visit https://platform.openai.com/api-keys
2. Create a new secret key
3. Copy it (format: `sk-...`)

### Step 2: Load Extension
1. Go to `chrome://extensions/`
2. Toggle "Developer mode" (top right)
3. Click "Load unpacked"
4. Select this folder

### Step 3: Configure
1. Click the extension icon
2. Paste your API key
3. Click "Save API Key"

### Step 4: Use
1. Visit any webpage
2. Click the extension icon
3. Click "Analyze Current Page"
4. View results!

## What You'll See

- **Red circle (70%+)**: AI-generated content
- **Orange circle (40-70%)**: Possibly AI-generated
- **Blue circle (<40%)**: Human-written content

## API Cost

Each analysis uses about 1,000-2,000 tokens. At typical OpenAI rates (~$0.00015/token), expect:
- ~$0.0002-0.0003 per analysis

## Troubleshooting

**"API key not found"**
- Verify you saved the key
- Make sure it starts with `sk-`

**"OpenAI API error"**
- Check your API key is valid
- Verify you have GPT-4 access
- Check remaining credits at https://platform.openai.com/account/billing/overview

**Extension not loading**
- Reload at `chrome://extensions/`
- Clear cache and restart Chrome

## Questions?

Refer to the main README.md for detailed information.
