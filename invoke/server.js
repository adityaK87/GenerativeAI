import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { generate } from "./chatbot.js";
const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
	const { message, threadId } = req.body;

	//validate the request
	if (!message || !threadId) {
		res.status(400).json({
			success: false,
			message: "All fields are required!!!",
		});
		return;
	}

	const assistantRes = await generate(message, threadId);

	res.status(200).json({
		success: true,
		message: assistantRes,
	});
	return;
});

const PORT = 3001;

app.listen(PORT, () => {
	console.log("Server is listening on port: " + PORT);
});
