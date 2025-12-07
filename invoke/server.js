import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.post("/text-generate", async (req, res) => {
	const { msg } = req.body;
	console.log(msg);
	res.status(200).json({
		success: true,
		messageContent: msg,
	});
});

app.listen(3000);
