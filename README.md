# Explainx.ai

An intelligent Chrome extension that summarises webpage content using OpenAI's GPT models. Get AI-powered summaries with a single click!

## Features

- 🎯 **One-Click Summarisation**: Beautiful circular button appears on every webpage
- 🤖 **AI-Powered**: Uses OpenAI's GPT-4o-mini for intelligent, contextual summaries
- 💾 **Save Summaries**: Store your favourite summaries for later reference
- 🎨 **Modern UI**: Clean, shadcn-inspired interface with smooth animations
- 🔐 **Privacy First**: API key stored locally, never shared
- ⚡ **Fast & Efficient**: Optimised content extraction and processing

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd chrome-boiler
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked"
   - Select the `build` folder from this project

## Setup

1. **Get your OpenAI API Key**
   - Visit [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Create a new API key
   - Copy the key

2. **Configure the Extension**
   - Click the Explainx icon in your Chrome toolbar
   - Navigate to the "Settings" tab
   - Paste your API key
   - Click "Save API Key"

## Usage

### Generating Summaries

1. Visit any webpage you want to summarise
2. Click the purple circular button in the top right corner
3. Wait for the AI to generate your summary
4. Choose to:
   - **Save**: Store the summary for later
   - **Regenerate**: Create a new summary
   - **Discard**: Close without saving

### Managing Summaries

- Click the Explainx icon in your toolbar
- View all saved summaries in the "Summaries" tab
- Click any summary card to visit the original page
- Delete individual summaries or clear all at once

## Development

### Available Scripts

- `npm start` - Start development server with hot reload
- `npm run build` - Build production-ready extension
- `npm run prettier` - Format code

### Project Structure

```
chrome-boiler/
├── src/
│   ├── assets/
│   │   └── img/          # Extension icons
│   ├── manifest.json     # Extension manifest
│   └── pages/
│       ├── Background/   # Background service worker
│       ├── Content/      # Content script (injected into pages)
│       └── Popup/        # Extension popup UI
├── utils/                # Build utilities
├── webpack.config.js     # Webpack configuration
└── package.json
```

## Technologies Used

- **React 18** - UI framework
- **Webpack 5** - Module bundler
- **OpenAI API** - AI summarisation
- **Chrome Extension Manifest V3** - Latest extension format
- **CSS3** - Modern styling with animations

## API Costs

This extension uses OpenAI's GPT-4o-mini model, which is cost-efficient:
- Pricing: ~$0.00015 per page summary (approximate)
- You can monitor usage in your OpenAI dashboard
- Consider setting usage limits in your OpenAI account

## Privacy & Security

- ✅ API key stored locally in Chrome storage
- ✅ No data sent to external servers (except OpenAI API)
- ✅ All summaries stored locally on your device
- ✅ No tracking or analytics

## Troubleshooting

### "API key not configured" error
- Make sure you've added your API key in Settings
- Verify the key is valid and has available credits

### Button doesn't appear
- Refresh the page after installing the extension
- Check if the page is a chrome:// or extension page (not supported)

### Summary generation fails
- Check your OpenAI API key has available credits
- Ensure you have internet connectivity
- Try regenerating the summary

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## Licence

MIT Licence - See LICENSE file for details

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using React and OpenAI
