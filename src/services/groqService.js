import Groq from "groq-sdk";

function getGroqClient() {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
        throw new Error("GROQ_API_KEY is not configured");
    }

    return new Groq({
        apiKey,
        timeout: 30000,
        maxRetries: 2
    });
}

export async function generateGroqResponse({
    message,
    systemPrompt
}) {
    const groq = getGroqClient();

    const model =
        process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    const completion = await groq.chat.completions.create({
        model: model,
        messages: [{
                role: "system",
                content: systemPrompt ||
                    "You are a helpful AI assistant. Give accurate, clear and concise answers."
            },
            {
                role: "user",
                content: message
            }
        ],
        temperature: 0.7,
        max_tokens: 1024
    });

    const choices = completion.choices || [];
    const firstChoice = choices.length > 0 ? choices[0] : null;
    const answer =
        firstChoice &&
        firstChoice.message &&
        typeof firstChoice.message.content === "string" ?
        firstChoice.message.content :
        "";

    const usage = completion.usage || {};

    return {
        answer: answer,
        model: model,
        provider: "groq",
        usage: {
            promptTokens: Number(usage.prompt_tokens || 0),
            completionTokens: Number(usage.completion_tokens || 0),
            totalTokens: Number(usage.total_tokens || 0)
        }
    };
}