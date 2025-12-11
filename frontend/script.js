const input = document.querySelector("#input-element");
const chatContainer = document.querySelector("#chat-container");
const askBtn = document.querySelector("#ask");

const loadingElem = document.createElement("div");
loadingElem.className = "my-6 animate-pulse";
loadingElem.textContent = "Thinking...";

const threadId =
	Date.now().toString(36) + Math.random().toString(36).substring(2, 8);

input.addEventListener("keyup", handleEnter);
askBtn.addEventListener("click", handleClick);

async function generateContent(msg) {
	/**
	 * 1.Append the message to UI
	 * 2. send the msg to llm
	 * 3. append response to the UI
	 */

	const msgDiv = document.createElement("div");
	msgDiv.className = `bg-neutral-800 rounded-xl max-w-fit ml-auto p-4 my-6`;
	msgDiv.textContent = msg;
	chatContainer.appendChild(msgDiv);

	//Input should be empty
	input.value = "";

	//loading element
	chatContainer.appendChild(loadingElem);

	//Send the message to the the Server
	const assistantMsg = await callServer(msg);
	const assistantMsgElem = document.createElement("div");
	assistantMsgElem.className = `max-w-fit`;
	assistantMsgElem.textContent = assistantMsg;
	chatContainer.appendChild(assistantMsgElem);

	//remove the loading indicator
	loadingElem.remove();
}

async function callServer(userMessage) {
	const res = await fetch("http://localhost:3001/chat", {
		method: "POST",
		headers: {
			"content-type": "application/json",
		},
		body: JSON.stringify({
			message: userMessage,
			threadId: threadId,
		}),
	});

	if (!res.ok) return "";

	const data = await res.json();
	return data.message;
}

function handleClick(e) {
	const msg = input.value.trim();
	if (!msg) {
		return;
	}
	generateContent(msg);
}

function handleEnter(e) {
	if (e.key === "Enter") {
		const msg = input.value.trim();
		if (!msg) {
			return;
		}
		generateContent(msg);
	}
}
