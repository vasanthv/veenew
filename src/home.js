import "./style.css";
import { randomRoomName } from "./room-names";

const form = document.querySelector("#roombox");
const input = form.querySelector("input");

form.addEventListener("submit", (e) => {
	e.preventDefault();
	window.location.pathname = input.value.trim() || randomRoomName();
});
