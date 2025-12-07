const input = document.querySelector("#input-element");
const chatContainer = document.querySelector("#chat-container");
const askBtn = document.querySelector("#ask");

input.addEventListener("keyup", handleEnter);

function generateContent(msg) {
	/**
	 * 1.Append the message to UI
	 * 2. send the msg to llm
	 * 3. append response to the UI
	 */

	const msgDiv = document.createElement("div");
	msgDiv.className = `bg-neutral-800 rounded-xl max-w-fit ml-auto p-4 my-3`;
	msgDiv.textContent = msg;
	chatContainer.appendChild(msgDiv);

	//Input should be empty
	input.value = "";

	//Send the message to the the Server
	fetch("http://localhost:3000/text-generate", {
		method: "POST",
		body: JSON.stringify({
			msg,
		}),
	})
		.then((res) => res.json())
		.then((data) => console.log(data));
}

askBtn.addEventListener("click", handleClick);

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
