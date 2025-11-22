// Handle overlay display when AI detection confidence is high
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showOverlay') {
    showOverlay(request.confidence);
    sendResponse({ success: true });
  } else if (request.action === 'hideOverlay') {
    hideOverlay();
    sendResponse({ success: true });
  }
});

function showOverlay(confidence) {
  // Remove existing overlay if present
  hideOverlay();

  // Create overlay container
  const overlay = document.createElement('div');
  overlay.id = 'ai-slop-detector-overlay';
  overlay.innerHTML = `
    <div class="ai-detector-overlay-content">
      <img class="ai-detector-brain" src="${chrome.runtime.getURL('sad_brain.png')}" alt="AI Detected">
      <div class="ai-detector-text">
        <strong>${confidence}% AI/Brainrot</strong>
        <p>This content appears to be AI/Brainrot</p>
      </div>
    </div>
  `;

  // Add styles
  const style = document.createElement('style');
  style.textContent = `
    #ai-slop-detector-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 107, 107, 0.15);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      pointer-events: none;
    }

    .ai-detector-overlay-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      pointer-events: auto;
      cursor: pointer;
    }

    .ai-detector-brain {
      width: 150px;
      height: 150px;
      margin-bottom: 20px;
      animation: float 3s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-10px);
      }
    }

    .ai-detector-text {
      background: white;
      padding: 20px 30px;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(255, 107, 107, 0.3);
      max-width: 400px;
    }

    .ai-detector-text strong {
      font-size: 24px;
      color: #FF6B6B;
      display: block;
      margin-bottom: 8px;
    }

    .ai-detector-text p {
      font-size: 14px;
      color: #666;
      margin: 0;
    }

    @media (max-width: 600px) {
      .ai-detector-brain {
        width: 100px;
        height: 100px;
      }

      .ai-detector-text {
        padding: 15px 20px;
      }

      .ai-detector-text strong {
        font-size: 18px;
      }
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(overlay);

  // Auto-hide after 8 seconds
  setTimeout(() => {
    hideOverlay();
  }, 8000);

  // Click to dismiss
  overlay.addEventListener('click', hideOverlay);
}

function hideOverlay() {
  const overlay = document.getElementById('ai-slop-detector-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.3s ease-out';
    setTimeout(() => {
      overlay.remove();
    }, 300);
  }
}
