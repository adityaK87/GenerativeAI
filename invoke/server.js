import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { generate } from "./chatbot.js";

const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
	const { message } = req.body;
	console.log(message);

	const assistantRes = await generate(message);

	res.status(200).json({
		success: true,
		assistantMessage: assistantRes,
	});
});

const PORT = 3001;

app.listen(PORT, () => {
	console.log("Server is listening on port: " + PORT);
});
