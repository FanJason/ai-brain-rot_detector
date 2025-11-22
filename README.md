# AI Slop Detector Chrome Extension

A Chrome extension that uses OpenAI's GPT-4 to detect AI-generated content on any webpage and provides a confidence percentage.

## Features

- 🤖 Analyzes text content on any webpage
- 🎯 Uses GPT-4 for accurate AI detection
- 📊 Provides confidence percentage (0-100%)
- 💡 Includes reasoning for the analysis
- 🔐 Secure API key storage (local to your browser)
- 🎨 Beautiful, intuitive UI

## Setup Instructions

### 1. Get Your OpenAI API Key

1. Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in with your OpenAI account (create one if needed)
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)
5. **Important**: Save this key securely - you won't be able to see it again!

### 2. Install the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Navigate to the folder containing this extension and select it
5. The extension should now appear in your extensions list

### 3. Configure Your API Key

1. Click the extension icon in your Chrome toolbar
2. Paste your OpenAI API key in the "OpenAI API Key" field
3. Click "Save API Key"
4. You'll see a confirmation message when saved

### 4. Use the Extension

1. Navigate to any webpage
2. Click the AI Slop Detector extension icon
3. Click "Analyze Current Page"
4. Wait for the analysis to complete
5. View the confidence percentage and reasoning

## How It Works

The extension:
1. **Extracts** all text content from the current webpage
2. **Sends** the text to OpenAI's API using GPT-4
3. **Analyzes** whether the content is likely AI-generated
4. **Returns** a confidence percentage (0-100%) and explanation

## Confidence Levels

- **70-100%**: Likely AI-Generated (shown in red)
- **40-70%**: Possibly AI-Generated (shown in orange)
- **0-40%**: Likely Human-Written (shown in blue)

## Privacy & Security

- Your API key is stored **locally** in your browser (not sent to any servers except OpenAI)
- Only the webpage content is sent to OpenAI's API for analysis
- No data is collected or logged by this extension
- You have full control over when analysis runs

## Requirements

- Chrome browser (version 88+)
- OpenAI API account with available credits
- API key with GPT-4 access

## Troubleshooting

### "API key not found" error
- Make sure you've saved your API key in the extension settings
- Verify the key starts with `sk-`

### "OpenAI API error" message
- Check that your API key is valid and has available credits
- Verify you have GPT-4 access on your OpenAI account
- Check your OpenAI usage limits

### Extension not working
- Try reloading the extension at `chrome://extensions/`
- Clear your browser cache
- Try unloading and reloading the extension

### "No content found" error
- The webpage may have minimal text content
- Some pages may have content blocked by security policies
- Try refreshing the page and analyzing again

## File Structure

```
ai-slop-detector/
├── manifest.json        # Extension configuration
├── popup.html          # UI for the popup window
├── popup.js            # Popup logic and interactions
├── background.js       # Service worker for API calls
├── content.js          # Content script for text extraction
└── icons/              # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## License

MIT License - Feel free to use and modify!

## Contributing

Found a bug or want to suggest improvements? Feel free to contribute!
