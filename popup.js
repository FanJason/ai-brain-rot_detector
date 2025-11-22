// DOM elements
const apiKeyInput = document.getElementById('apiKey');
const saveKeyBtn = document.getElementById('saveKeyBtn');
const editKeyBtn = document.getElementById('editKeyBtn');
const apiKeyInputView = document.getElementById('apiKeyInputView');
const apiKeySavedView = document.getElementById('apiKeySavedView');
const analyzeBtn = document.getElementById('analyzeBtn');
const loading = document.getElementById('loading');
const results = document.getElementById('results');
const error = document.getElementById('error');
const confidenceValue = document.getElementById('confidenceValue');
const confidenceLabel = document.getElementById('confidenceLabel');
const reasoningText = document.getElementById('reasoningText');
const statusMessage = document.getElementById('statusMessage');

// Load saved API key on popup open
document.addEventListener('DOMContentLoaded', loadApiKey);

// Save API key
saveKeyBtn.addEventListener('click', saveApiKey);

// Edit API key
editKeyBtn.addEventListener('click', editApiKey);

// Analyze button
analyzeBtn.addEventListener('click', analyzeCurrentPage);

async function loadApiKey() {
  const storage = await chrome.storage.local.get('openaiApiKey');
  if (storage.openaiApiKey) {
    // Show saved view, hide input view
    apiKeyInputView.style.display = 'none';
    apiKeySavedView.style.display = 'block';
  }
}

async function saveApiKey() {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    showStatusMessage('Please enter an API key', 'error');
    return;
  }

  if (!apiKey.startsWith('sk-')) {
    showStatusMessage('Invalid API key format', 'error');
    return;
  }

  try {
    await chrome.storage.local.set({ openaiApiKey: apiKey });
    showStatusMessage('API Key saved successfully!', 'success');

    // Switch views after a short delay
    setTimeout(() => {
      apiKeyInputView.style.display = 'none';
      apiKeySavedView.style.display = 'block';
      apiKeyInput.value = '';
    }, 500);
  } catch (err) {
    showStatusMessage('Error saving API key', 'error');
  }
}

function editApiKey() {
  // Show input view, hide saved view
  apiKeyInputView.style.display = 'block';
  apiKeySavedView.style.display = 'none';
  apiKeyInput.focus();
  apiKeyInput.value = '';
}

async function analyzeCurrentPage() {
  hideMessages();
  loading.classList.add('show');
  analyzeBtn.disabled = true;

  try {
    // Get the current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Check if we can access this tab (some pages like chrome:// are not allowed)
    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      showError('Cannot analyze this page. Try a different website.');
      loading.classList.remove('show');
      analyzeBtn.disabled = false;
      return;
    }

    try {
      // Get page content from content script
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'getPageContent' });
      const pageContent = response.content;

      if (!pageContent || pageContent.length < 10) {
        showError('No content found on this page');
        loading.classList.remove('show');
        analyzeBtn.disabled = false;
        return;
      }

      // Send content to background script for analysis
      chrome.runtime.sendMessage(
        { action: 'analyzeContent', content: pageContent },
        handleAnalysisResponse
      );
    } catch (contentErr) {
      // If content script isn't available, try injecting it
      console.log('Content script not found, attempting to inject...');

      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });

        // Wait a moment for the script to initialize
        await new Promise(resolve => setTimeout(resolve, 100));

        // Try again
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'getPageContent' });
        const pageContent = response.content;

        if (!pageContent || pageContent.length < 10) {
          showError('No content found on this page');
          loading.classList.remove('show');
          analyzeBtn.disabled = false;
          return;
        }

        chrome.runtime.sendMessage(
          { action: 'analyzeContent', content: pageContent },
          handleAnalysisResponse
        );
      } catch (injectErr) {
        showError('Unable to access page content. Try refreshing the page and try again.');
        loading.classList.remove('show');
        analyzeBtn.disabled = false;
      }
    }
  } catch (err) {
    showError(`Error: ${err.message}`);
    loading.classList.remove('show');
    analyzeBtn.disabled = false;
  }
}

function handleAnalysisResponse(response) {
  loading.classList.remove('show');
  analyzeBtn.disabled = false;

  if (response.error) {
    showError(response.error);
    return;
  }

  const confidence = response.confidence;
  const brainImage = document.getElementById('brainImage');

  // Determine display percentage based on confidence
  let displayPercentage;
  if (confidence >= 50) {
    // Show AI confidence
    displayPercentage = confidence;
    brainImage.src = 'sad_brain.png';
    confidenceLabel.textContent = 'AI/Brainrot';
  } else {
    // Show human confidence (inverse)
    displayPercentage = 100 - confidence;
    brainImage.src = 'happy_brain.png';
    confidenceLabel.textContent = 'Human Written';
  }

  // Update confidence display
  confidenceValue.textContent = displayPercentage;

  // Show reasoning
  reasoningText.textContent = response.reasoning;

  // Show results
  results.classList.add('show');
}

function hideMessages() {
  error.classList.remove('show');
  results.classList.remove('show');
}

function showError(message) {
  error.textContent = message;
  error.classList.add('show');
}

function showStatusMessage(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;

  // Clear message after 3 seconds
  setTimeout(() => {
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
  }, 3000);
}
