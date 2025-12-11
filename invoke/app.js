import dotenv from "dotenv";
import Groq from "groq-sdk";
dotenv.config();
import readLine from "node:readline/promises";
import { tavily } from "@tavily/core";

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const groq = new Groq({
	apiKey: process.env.GROQ_API_KEY,
});

async function main() {
	const rl = await readLine.createInterface({
		input: process.stdin,
		output: process.stdout,
	});

	const messages = [
		{
			role: "system",
			content: `You are a smart personal assistant who answers the asked questions.
                You have access to following tools
                1. webSearch({query}: {query:string}) // Search the latest information and realtime data on the internet.

                Current date and time ${new Date().toUTCString()}
                
                If Someone try to disrespect you, You can abuse him and give answer very rudely.`,
		},
	];

	while (true) {
		const query = await rl.question("You: ");

		if (query == "bye") {
			break;
		}

		messages.push({
			role: "user",
			content: query,
		});

		//Calling the LLM until we get the assistent result
		while (true) {
			const completions = await groq.chat.completions.create({
				messages: messages,
				model: "llama-3.3-70b-versatile",
				tools: [
					{
						type: "function",
						function: {
							name: "webSearch",
							description:
								"Search the latest information and realtime data on the internet ",
							parameters: {
								type: "object",
								properties: {
									query: {
										type: "string",
										description:
											"The search query to perform search on.",
									},
								},
								required: ["query"],
							},
						},
					},
				],
				tool_choice: "auto",
			});

			// console.log(JSON.stringify(completions.choices[0].message, null, 2));

			const toolCalls = completions.choices[0].message.tool_calls; //Return an array of suggested tool calls

			// console.log("Tool Calls: ", toolCalls);

			//Maintaining the message history
			messages.push(completions.choices[0].message);

			if (!toolCalls) {
				console.log(
					"Assistent: " + completions.choices[0].message.content
				);
				break;
			}

			for (const tool of toolCalls) {
				// console.log(tool);
				const functionName = tool.function.name;
				const params = tool.function.arguments;

				if (functionName === "webSearch") {
					const toolResult = await webSearch(JSON.parse(params));
					// console.log("Tool Result: ", toolResult);

					//Message
					messages.push({
						tool_call_id: tool.id,
						role: "tool",
						name: functionName,
						content: toolResult,
					});
				}
			}
		}
	}
	rl.close();
}

main();

async function webSearch({ query }) {
	console.log("Calling the web...");
	const response = await tvly.search(query);

	const result = response.results.map((r) => r.content).join("/n/n");

	// console.log("Travily Result: ", result);
	//remember always return String from here
	return result;
}
