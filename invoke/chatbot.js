import Groq from "groq-sdk";
import { tavily } from "@tavily/core";

import dotenv from "dotenv";
import { SYSTEM_PROMPT } from "./prompts.js";
dotenv.config();

import NodeCache from "node-cache";
const cache = new NodeCache({ stdTTL: 60 * 60 * 24 }); //24 hours

const groq = new Groq({
	apiKey: process.env.GROQ_API_KEY,
});

const tvly = new tavily({
	apiKey: process.env.TAVILY_API_KEY,
});

export async function generate(question, threadId) {
	// console.log("Calling the Generate Function....");
	const baseMessage = [
		{
			role: "system",
			content: SYSTEM_PROMPT,
		},
	];

	const messages = cache.get(threadId) ?? baseMessage;

	messages.push({
		role: "user",
		content: question,
	});

	const MAX_RETRIES = 5;
	let count = 0;

	while (true) {
		if (count > MAX_RETRIES) {
			return "Sorry, I'm having trouble processing your request right now. Please try again later.";
		}
		count++;

		const completion = await groq.chat.completions.create({
			model: "llama-3.3-70b-versatile",
			messages: messages,
			tools: [
				{
					type: "function",
					function: {
						name: "webSearch",
						description:
							"Search the latest information and realtime data on the internet",
						parameters: {
							// JSON Schema object
							type: "object",
							properties: {
								query: {
									type: "string",
									description:
										"The Search query to perform search on",
								},
							},
							required: ["query"],
						},
					},
				},
			],
			tool_choice: "auto",
		});

		const toolCalls = completion.choices[0].message.tool_calls;
		messages.push(completion.choices[0].message);

		if (!toolCalls) {
			// console.log(completion.choices[0]?.message?.content);
			cache.set(threadId, messages);
			return completion.choices[0].message.content;
		}

		for (const tool of toolCalls) {
			const functionName = tool.function.name;
			const params = tool.function.arguments;

			if (functionName == "webSearch") {
				const toolResult = await webSearch(JSON.parse(params));
				messages.push({
					name: functionName,
					role: "tool",
					tool_call_id: tool.id,
					content: toolResult,
				});
			}
		}
	}
}

async function webSearch({ query }) {
	console.log("Calling the web search tool");
	const res = await tvly.search(query);

	const finalResult = res.results
		.map((result) => result.content)
		.join("\n\n");

	return finalResult;
}
