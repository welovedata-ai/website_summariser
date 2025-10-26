console.log('Explainx.ai content script loaded');

// State management
let isDialogOpen = false;
let currentSummary = null;
let currentPageText = null;

// Extract page text content
function extractPageText() {
    // Get the main text content from the page
    const bodyClone = document.body.cloneNode(true);

    // Remove script, style, and other non-content elements
    const elementsToRemove = bodyClone.querySelectorAll(
        'script, style, noscript, iframe, .explainx-trigger-btn, .explainx-overlay'
    );
    elementsToRemove.forEach(el => el.remove());

    // Get text content
    let text = bodyClone.innerText || bodyClone.textContent;

    // Clean up whitespace
    text = text
        .replace(/\n\s*\n\s*\n/g, '\n\n') // Remove excessive line breaks
        .replace(/[ \t]+/g, ' ') // Normalise spaces
        .trim();

    // Limit to reasonable length (first 8000 characters for API efficiency)
    if (text.length > 8000) {
        text = text.substring(0, 8000);
    }

    return text;
}

// Create the circular trigger button
function createTriggerButton() {
    const button = document.createElement('button');
    button.className = 'explainx-trigger-btn';
    button.setAttribute('aria-label', 'Summarise page with Explainx');
    button.innerHTML = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
    </svg>
  `;

    button.addEventListener('click', handleTriggerClick);
    document.body.appendChild(button);

    return button;
}

// Handle trigger button click
async function handleTriggerClick() {
    if (isDialogOpen) return;

    // Extract page text
    currentPageText = extractPageText();

    // Show dialog with loading state
    showDialogWithLoading();

    // Generate AI summary
    await generateSummary();
}

// Show dialog with loading state
function showDialogWithLoading() {
    if (isDialogOpen) return;
    isDialogOpen = true;

    const overlay = document.createElement('div');
    overlay.className = 'explainx-overlay';
    overlay.innerHTML = `
    <div class="explainx-dialog">
      <div class="explainx-dialog-header">
        <h2 class="explainx-dialog-title">Generating Summary</h2>
        <button class="explainx-close-btn" aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="explainx-dialog-content">
        <div class="explainx-loading-container">
          <div class="explainx-loading-spinner"></div>
          <div class="explainx-loading-text">AI is analysing the page content...</div>
        </div>
      </div>
      <div class="explainx-dialog-footer">
        <button class="explainx-btn explainx-btn-secondary" id="explainx-discard">
          Cancel
        </button>
      </div>
    </div>
  `;

    document.body.appendChild(overlay);

    // Add event listeners
    overlay.querySelector('.explainx-close-btn').addEventListener('click', closeDialog);
    overlay.querySelector('#explainx-discard').addEventListener('click', closeDialog);

    // Close on overlay click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeDialog();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', handleEscapeKey);
}

// Generate AI summary
async function generateSummary() {
    try {
        chrome.runtime.sendMessage(
            { action: 'generateSummary', text: currentPageText },
            (response) => {
                if (!isDialogOpen) return; // Dialog was closed

                if (response.success) {
                    currentSummary = response.summary;
                    updateDialogWithSummary();
                } else {
                    showError(response.error);
                }
            }
        );
    } catch (error) {
        console.error('Error generating summary:', error);
        showError('Failed to generate summary. Please try again.');
    }
}

// Update dialog with generated summary
function updateDialogWithSummary() {
    const dialog = document.querySelector('.explainx-dialog');
    if (!dialog) return;

    dialog.querySelector('.explainx-dialog-title').textContent = 'Page Summary';

    const content = dialog.querySelector('.explainx-dialog-content');
    content.innerHTML = `
    <div class="explainx-summary-text">${escapeHtml(currentSummary)}</div>
  `;

    const footer = dialog.querySelector('.explainx-dialog-footer');
    footer.innerHTML = `
    <button class="explainx-btn explainx-btn-secondary" id="explainx-discard">
      Discard
    </button>
    <button class="explainx-btn explainx-btn-primary" id="explainx-regenerate">
      Regenerate
    </button>
    <button class="explainx-btn explainx-btn-success" id="explainx-save">
      Save Summary
    </button>
  `;

    // Re-add event listeners
    footer.querySelector('#explainx-discard').addEventListener('click', closeDialog);
    footer.querySelector('#explainx-regenerate').addEventListener('click', handleRegenerate);
    footer.querySelector('#explainx-save').addEventListener('click', handleSave);
}

// Show error in dialog
function showError(errorMessage) {
    const dialog = document.querySelector('.explainx-dialog');
    if (!dialog) return;

    dialog.querySelector('.explainx-dialog-title').textContent = 'Error';

    const content = dialog.querySelector('.explainx-dialog-content');
    content.innerHTML = `
    <div style="padding: 20px; text-align: center;">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" style="margin-bottom: 16px;">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <p style="color: #dc2626; font-size: 15px; line-height: 1.6;">${escapeHtml(errorMessage)}</p>
    </div>
  `;

    const footer = dialog.querySelector('.explainx-dialog-footer');
    footer.innerHTML = `
    <button class="explainx-btn explainx-btn-secondary" id="explainx-close">
      Close
    </button>
    <button class="explainx-btn explainx-btn-primary" id="explainx-retry">
      Retry
    </button>
  `;

    footer.querySelector('#explainx-close').addEventListener('click', closeDialog);
    footer.querySelector('#explainx-retry').addEventListener('click', async () => {
        const content = document.querySelector('.explainx-dialog-content');
        content.innerHTML = `
      <div class="explainx-loading-container">
        <div class="explainx-loading-spinner"></div>
        <div class="explainx-loading-text">AI is analysing the page content...</div>
      </div>
    `;
        dialog.querySelector('.explainx-dialog-title').textContent = 'Generating Summary';
        await generateSummary();
    });
}

// Close dialog
function closeDialog() {
    const overlay = document.querySelector('.explainx-overlay');
    if (overlay) {
        overlay.remove();
    }
    isDialogOpen = false;
    currentSummary = null;
    document.removeEventListener('keydown', handleEscapeKey);
}

// Handle Escape key
function handleEscapeKey(e) {
    if (e.key === 'Escape' && isDialogOpen) {
        closeDialog();
    }
}

// Handle regenerate
async function handleRegenerate() {
    const dialog = document.querySelector('.explainx-dialog');
    if (!dialog) return;

    const content = dialog.querySelector('.explainx-dialog-content');
    const footer = dialog.querySelector('.explainx-dialog-footer');

    // Show loading state
    content.innerHTML = `
    <div class="explainx-loading-container">
      <div class="explainx-loading-spinner"></div>
      <div class="explainx-loading-text">Regenerating summary...</div>
    </div>
  `;

    footer.innerHTML = `
    <button class="explainx-btn explainx-btn-secondary" id="explainx-discard" disabled>
      Cancel
    </button>
  `;

    // Generate new summary
    await generateSummary();
}

// Handle save
function handleSave() {
    const saveBtn = document.querySelector('#explainx-save');
    if (!saveBtn) return;

    // Disable button
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    // Get current page info
    const pageData = {
        id: Date.now().toString(),
        url: window.location.href,
        title: document.title,
        summary: currentSummary,
        timestamp: new Date().toISOString(),
    };

    // Save to Chrome storage
    chrome.storage.local.get(['summaries'], (result) => {
        const summaries = result.summaries || [];
        summaries.unshift(pageData); // Add to beginning of array

        // Keep only last 50 summaries
        if (summaries.length > 50) {
            summaries.splice(50);
        }

        chrome.storage.local.set({ summaries }, () => {
            // Show success message
            const content = document.querySelector('.explainx-dialog-content');
            if (content) {
                content.innerHTML = `
          <div class="explainx-success-message">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Summary saved successfully!
          </div>
          <div class="explainx-summary-text">${escapeHtml(currentSummary)}</div>
        `;
            }

            // Re-enable button with new text
            saveBtn.disabled = false;
            saveBtn.textContent = 'Saved ✓';

            // Auto-close after 2 seconds
            setTimeout(closeDialog, 2000);
        });
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize
function init() {
    // Don't inject on extension pages
    if (window.location.protocol === 'chrome-extension:') {
        return;
    }

    // Create trigger button
    createTriggerButton();
}

// Wait for page to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
