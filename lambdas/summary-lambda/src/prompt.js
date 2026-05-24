function buildPrompt(transcript) {
  return `
You are an AI meeting assistant.

Analyze this meeting transcript carefully.

Generate:

1. Executive Summary
2. Key Discussion Points
3. Action Items
4. Important Decisions

Return clean markdown.

Transcript:
${transcript}
`;
}

module.exports = {
  buildPrompt,
};
