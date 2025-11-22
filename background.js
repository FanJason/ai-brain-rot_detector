// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'analyzeContent') {
    const tabId = sender && sender.tab ? sender.tab.id : null;
    analyzeContentWithOpenAI(request.content, tabId, sendResponse);
    return true; // Keep the message channel open for async response
  }
});

async function analyzeContentWithOpenAI(content, tabId, sendResponse) {
  try {
    // Get API key from storage
    const storage = await chrome.storage.local.get('openaiApiKey');
    const apiKey = storage.openaiApiKey;

    if (!apiKey) {
      sendResponse({
        error: 'API key not found. Please set your OpenAI API key in the extension options.'
      });
      return;
    }

    // Truncate content to avoid token limits (keep first ~2000 characters)
    const truncatedContent = content.substring(0, 2000);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert at detecting AI-generated content. Analyze the provided text and determine the likelihood that it was written by an AI. Be VERY conservative - assume human unless there are STRONG signs of AI.

STRONG AI INDICATORS (only count if multiple present):
- Repetitive, templated structure (same format repeated identically)
- Completely generic language with zero personality or unique voice
- No specific names, dates, places, or verifiable details
- Robotic, lifeless descriptions of common topics
- Obvious keyword stuffing or SEO-optimization language
- Unnatural transitions and paragraphs that don't flow naturally
- Absence of ANY personal opinion, emotion, or perspective

HUMAN WRITING SIGNS (heavily weight these):
- Specific personal anecdotes, names, and life details
- Unique voice, personality, and perspective coming through
- Natural conversational tone, including informal language
- Typos, grammatical imperfections, or colloquialisms
- Emojis, formatting quirks, or stylistic choices
- Personal opinions expressed strongly
- References to specific experiences, locations, or time periods
- Mix of formal and informal language

Important: Well-written content, professional tone, good grammar, and personal essays are NOT indicators of AI. Most human writing is good! Only flag if it feels COMPLETELY generic and impersonal.

Respond ONLY with valid JSON (no markdown, no code blocks, no extra text) with two fields: "confidence" (integer 0-100) and "reasoning" (brief 1-2 sentence explanation).`
          },
          {
            role: 'user',
            content: `Analyze this text for AI-generated content:\n\n${truncatedContent}`
          }
        ],
        temperature: 0.2
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      sendResponse({
        error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}`
      });
      return;
    }

    const data = await response.json();
    const analysisText = data.choices[0].message.content;

    // Parse the JSON response - handle markdown code blocks
    let jsonString = analysisText;

    // Remove markdown code blocks if present
    if (jsonString.includes('```json')) {
      jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (jsonString.includes('```')) {
      jsonString = jsonString.replace(/```\n?/g, '');
    }

    // Trim whitespace
    jsonString = jsonString.trim();

    // Parse the cleaned JSON
    const analysis = JSON.parse(jsonString);
    const confidence = Math.round(analysis.confidence);

    try {
      sendResponse({
        success: true,
        confidence: confidence,
        reasoning: analysis.reasoning
      });
    } catch (err) {
      // Silently ignore response errors
    }
  } catch (error) {
    try {
      sendResponse({
        error: `Error analyzing content: ${error.message}`
      });
    } catch (err) {
      // Silently ignore response errors
    }
  }
}
