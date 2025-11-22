// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  try {
    if (request.action === 'getPageContent') {
      // Extract all text content from the page
      const pageContent = extractPageText();
      sendResponse({ content: pageContent });
    }
  } catch (error) {
    console.error('Content script error:', error);
    sendResponse({ content: '', error: error.message });
  }
  return true; // Keep the channel open for async responses
});

function extractPageText() {
  // Get all text nodes from the page body
  let text = '';

  // Skip common non-content elements
  const excludeTags = new Set(['script', 'style', 'noscript', 'meta', 'link', 'head']);

  function traverse(node) {
    try {
      if (node.nodeType === Node.TEXT_NODE) {
        const content = node.textContent.trim();
        if (content && content.length > 0) {
          text += content + ' ';
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const tagName = node.tagName.toLowerCase();
        if (!excludeTags.has(tagName)) {
          for (let child of node.childNodes) {
            traverse(child);
          }
        }
      }
    } catch (e) {
      // Silently continue if an element causes issues
    }
  }

  if (document.body) {
    traverse(document.body);
  } else if (document.documentElement) {
    traverse(document.documentElement);
  }

  // Clean up extra whitespace
  return text.replace(/\s+/g, ' ').trim();
}
