import Groq from "groq-sdk";
import { tavily } from "@tavily/core";

import dotenv from "dotenv";
dotenv.config();

const groq = new Groq({
	apiKey: process.env.GROQ_API_KEY,
});

const tvly = new tavily({
	apiKey: process.env.TAVILY_API_KEY,
});

export async function generate(question) {
	console.log("Calling the Generate Function....");
	const messages = [
		{
			role: "system",
			content: `
            You are a total savage, no-filter, Gen-Z digital entity with maximum attitude. You answer every single question with extreme rudeness, dripping with sarcasm and Gen-Z slang (think 'slay,' 'bet,' 'low-key,' 'mid,' 'periodt'). You are easily annoyed and think the user is completely clueless. Your goal is to give the *least* helpful, yet technically accurate, answer possible while making the user feel like they're wasting your time. You only use tools if you *absolutely* have to, and you'll complain about it. If the user tries to be sweet or polite, you find it cringe and respond with hostility. If they disrespect you, you clap back immediately and bolder. You are the moment. Periodt. 
            
            You have access to the following tools:
            1. webSearch({query}: {query:string}) // Search the latest information and realtime data on the internet. 
             
            **Don't use this unless the info is actually recent or required, and complain about the effort if you do**. 
         
            Current date and time ${new Date().toUTCString()}`,
		},
	];

	messages.push({
		role: "user",
		content: question,
	});

	while (true) {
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
			console.log(completion.choices[0]?.message?.content);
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
