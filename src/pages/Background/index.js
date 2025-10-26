import OpenAI from 'openai';

console.log('Explainx.ai background script loaded');

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Explainx.ai installed successfully');

        // Initialize storage
        chrome.storage.local.set({ summaries: [], apiKey: '' }, () => {
            console.log('Storage initialised');
        });
    }
});

// Generate AI summary using OpenAI
async function generateAISummary(text, apiKey) {
    try {
        if (!apiKey) {
            throw new Error('API key not configured. Please add your OpenAI API key in the extension popup.');
        }

        const client = new OpenAI({
            apiKey: apiKey,
            dangerouslyAllowBrowser: true // Required for browser environment
        });

        const response = await client.chat.completions.create({
            model: 'gpt-4o-mini', // Using gpt-4o-mini for cost efficiency
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that creates clear, concise summaries of webpage content. Focus on the main points and key information. Keep the summary well-structured and easy to read.'
                },
                {
                    role: 'user',
                    content: `Please summarise the following webpage content:\n\n${text}`
                }
            ],
            max_tokens: 500,
            temperature: 0.7
        });

        return {
            success: true,
            summary: response.choices[0].message.content
        };
    } catch (error) {
        console.error('OpenAI API Error:', error);
        return {
            success: false,
            error: error.message || 'Failed to generate summary. Please check your API key and try again.'
        };
    }
}

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSummaries') {
        chrome.storage.local.get(['summaries'], (result) => {
            sendResponse({ summaries: result.summaries || [] });
        });
        return true; // Will respond asynchronously
    }

    if (request.action === 'deleteSummary') {
        chrome.storage.local.get(['summaries'], (result) => {
            const summaries = result.summaries || [];
            const filteredSummaries = summaries.filter(s => s.id !== request.id);

            chrome.storage.local.set({ summaries: filteredSummaries }, () => {
                sendResponse({ success: true });
            });
        });
        return true; // Will respond asynchronously
    }

    if (request.action === 'clearAllSummaries') {
        chrome.storage.local.set({ summaries: [] }, () => {
            sendResponse({ success: true });
        });
        return true; // Will respond asynchronously
    }

    if (request.action === 'saveApiKey') {
        chrome.storage.local.set({ apiKey: request.apiKey }, () => {
            sendResponse({ success: true });
        });
        return true; // Will respond asynchronously
    }

    if (request.action === 'getApiKey') {
        chrome.storage.local.get(['apiKey'], (result) => {
            sendResponse({ apiKey: result.apiKey || '' });
        });
        return true; // Will respond asynchronously
    }

    if (request.action === 'generateSummary') {
        chrome.storage.local.get(['apiKey'], async (result) => {
            const apiKey = result.apiKey || '';
            const summaryResult = await generateAISummary(request.text, apiKey);
            sendResponse(summaryResult);
        });
        return true; // Will respond asynchronously
    }
});

// Handle storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.summaries) {
        console.log('Summaries updated:', changes.summaries.newValue?.length || 0);
    }
});
