import { createApp } from "vue";
import "./style.css";
import "./room.css";
import { joinCall } from "./peer";
import { isValidRoomName, randomRoomName } from "./room-names";

// The grid always has at least this many tiles, with empty seats holding their
// place. Rooms of 5 or 6 (the cap) grow the grid instead.
const MIN_TILES = 4;

// Longest chat message that can be sent, enforced on the input and on send.
const MAX_CHAT_LENGTH = 320;

const roomId = window.location.pathname.replace(/^\/|\/$/g, "");

// Old links to /random still get a fresh room.
if (roomId === "random") window.location.replace(`/${randomRoomName()}`);

document.title = `Veenew / ${isValidRoomName(roomId) ? roomId : "Invalid room"}`;

// Kept out of Vue's data: these are not for rendering, and must not be wrapped in proxies.
let call = null;
let leaving = Promise.resolve();
let mediaReady = Promise.resolve();

createApp({
	data() {
		const searchParams = new URLSearchParams(window.location.search);

		const name = searchParams.get("name");
		const chatEnabled = searchParams.get("chat") !== "false";

		return {
			roomId,
			isValidRoom: isValidRoomName(roomId),
			audioDevices: [],
			videoDevices: [],
			audioEnabled: true,
			videoEnabled: true,
			selectedAudioDeviceId: null,
			selectedVideoDeviceId: null,
			name: name ?? window.localStorage.name,
			callInitiated: false,
			localMediaStream: null,
			screenShareStream: null,
			isScreenSharing: false,
			peers: {},
			chatEnabled,
			chats: [],
			chatMessage: "",
			maxChatLength: MAX_CHAT_LENGTH,
			showChat: false,
			showExtraControls: false,
			toast: [{ type: "", message: "" }],
		};
	},
	computed: {
		peersArray() {
			return Object.entries(this.peers).map(([id, peer]) => ({ id, ...peer }));
		},
		screenShareSupported() {
			return navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia;
		},
		gridSize() {
			const tiles = Math.max(MIN_TILES, this.peersArray.length + 1); // +1 for self
			const columns = tiles <= 4 ? 2 : 3;
			return { columns, rows: Math.ceil(tiles / columns) };
		},
		gridStyle() {
			return {
				gridTemplateColumns: `repeat(${this.gridSize.columns}, 1fr)`,
				gridTemplateRows: `repeat(${this.gridSize.rows}, 1fr)`,
			};
		},
		emptySlots() {
			const totalParticipants = this.peersArray.length + 1; // +1 for self

			return Math.max(0, this.gridSize.columns * this.gridSize.rows - totalParticipants);
		},
	},
	watch: {
		callInitiated(newValue, oldValue) {
			if (oldValue && !newValue) {
				// Call ended, clean up screen sharing
				this.cleanupScreenShare();
			}
		},
	},
	methods: {
		toggleChat() {
			this.showChat = !this.showChat;
			this.showExtraControls = false;
		},
		toggleExtraControls() {
			this.showExtraControls = !this.showExtraControls;
			this.showChat = false;
		},
		resetPopups() {
			this.showChat = false;
			this.showExtraControls = false;
		},
		async toggleMedia(kind) {
			const enabledKey = kind + "Enabled";
			const selectedDeviceIdKey = "selected" + (kind.charAt(0).toUpperCase() + kind.slice(1)) + "DeviceId";
			const getTracks = kind === "audio" ? "getAudioTracks" : "getVideoTracks";
			const replaceTrackMethod = kind === "audio" ? "replaceAudioTrack" : "replaceVideoTrack";

			const existingTrack = this.localMediaStream[getTracks]()[0];

			if (existingTrack && this[enabledKey]) {
				existingTrack.enabled = false;
				this[enabledKey] = false;
				existingTrack.stop();
				this.removeMediaTrack(kind);
			} else {
				try {
					const constraints =
						kind === "audio"
							? { audio: { deviceId: { exact: this[selectedDeviceIdKey] } }, video: false }
							: { audio: false, video: { deviceId: { exact: this[selectedDeviceIdKey] } } };
					const newStream = await navigator.mediaDevices.getUserMedia(constraints);
					const newTrack = newStream[getTracks]()[0];
					this[replaceTrackMethod](newTrack);
					this[enabledKey] = true;
				} catch {
					this.setToast(`Failed to enable ${kind}`);
				}
			}
		},
		removeMediaTrack(kind) {
			// kind: "video" or "audio"
			const blankTrack = this.getBlankTrack(kind);
			if (!blankTrack) return;

			this.replaceOutgoingTrack(kind, blankTrack);
		},
		replaceVideoTrack(newVideoTrack) {
			this.replaceOutgoingTrack("video", newVideoTrack);
		},
		replaceAudioTrack(newAudioTrack) {
			this.replaceOutgoingTrack("audio", newAudioTrack);
		},
		// Swaps the track we send to every peer.
		replaceOutgoingTrack(kind, newTrack) {
			const stream = this.localMediaStream;
			if (!stream) return;

			// The local stream is also what the self tile shows, and what later joiners get.
			const oldTrack = stream.getTracks().find((track) => track.kind === kind);
			stream.removeTrack(oldTrack);
			stream.addTrack(newTrack);
			call?.replaceTrack(oldTrack, newTrack).catch((error) => console.error("Unable to replace track", error));
		},
		async startScreenShare() {
			try {
				// Get screen share stream
				const screenStream = await navigator.mediaDevices.getDisplayMedia({
					video: {
						cursor: "always",
						displaySurface: "monitor",
					},
					audio: false,
				});

				// Check if stream has video tracks
				if (!screenStream.getVideoTracks().length) {
					screenStream.getTracks().forEach((track) => track.stop());
					this.setToast("No video track found in screen share");
					return;
				}

				this.screenShareStream = screenStream;
				this.isScreenSharing = true;

				// Handle screen share stop
				screenStream.getVideoTracks()[0].onended = () => {
					this.stopScreenShare();
				};

				// Replace video track with screen share track
				const screenVideoTrack = screenStream.getVideoTracks()[0];
				this.replaceVideoTrack(screenVideoTrack);

				this.setToast("Screen sharing started", "success");
			} catch (error) {
				console.error("Error starting screen share:", error);
				if (error.name === "NotAllowedError") {
					this.setToast("Screen sharing permission denied");
				} else if (error.name === "NotSupportedError") {
					this.setToast("Screen sharing not supported in this browser");
				} else if (error.name === "AbortError") {
					// User cancelled the screen share dialog
				} else {
					this.setToast("Failed to start screen sharing");
				}
			}
		},

		async stopScreenShare() {
			try {
				if (this.screenShareStream) {
					// Stop all tracks in screen share stream
					this.screenShareStream.getTracks().forEach((track) => track.stop());
					this.screenShareStream = null;
				}

				this.isScreenSharing = false;

				// Get new video stream with the selected video device
				const newVideoStream = await navigator.mediaDevices.getUserMedia({
					audio: false,
					video: { deviceId: { exact: this.selectedVideoDeviceId } },
				});

				// Replace video track with camera track
				const newVideoTrack = newVideoStream.getVideoTracks()[0];
				this.replaceVideoTrack(newVideoTrack);

				this.setToast("Screen sharing stopped", "success");
			} catch (error) {
				console.error("Error stopping screen share:", error);
				this.setToast("Failed to stop screen sharing");
			}
		},

		toggleScreenShare() {
			if (this.isScreenSharing) {
				this.stopScreenShare();
			} else {
				this.startScreenShare();
			}
			this.showExtraControls = false;
		},

		cleanupScreenShare() {
			if (this.screenShareStream) {
				this.screenShareStream.getTracks().forEach((track) => track.stop());
				this.screenShareStream = null;
			}
			this.isScreenSharing = false;
		},

		async initiateCall() {
			if (!this.name) return alert("Please enter your name");
			this.callInitiated = true;
			this.showExtraControls = false;

			// The preview may still be waiting on the camera, or the last call on hanging up.
			await Promise.all([mediaReady, leaving]);
			if (!this.callInitiated || call) return;

			call = joinCall({
				roomId: this.roomId,
				name: this.name,
				stream: this.localMediaStream,
				maxChatLength: MAX_CHAT_LENGTH,
				onPeerJoin: (peerId) => {
					this.peers[peerId] = { name: "", stream: null, isTalking: false };
				},
				onPeerLeave: (peerId) => {
					delete this.peers[peerId];
				},
				onStream: (peerId, stream, name) => {
					if (this.peers[peerId]) Object.assign(this.peers[peerId], { stream, name });
				},
				onTalking: (peerId, isTalking) => {
					if (this.peers[peerId]) this.peers[peerId].isTalking = isTalking;
				},
				onChat: (peerId, message) => {
					if (!this.peers[peerId]) return;
					this.showChat = true;
					this.addChat(this.peers[peerId].name, message);
				},
				onRoomFull: (maxUsers) => this.handleRoomFull(maxUsers),
				onConnectionError: (code) =>
					this.setToast(
						code === "relay-failed"
							? "Unable to reach the network that connects people. Check your connection and rejoin."
							: "Unable to connect to someone in this room. A firewall may be blocking direct calls."
					),
			});
		},
		setToast(message, type = "error") {
			this.toast = { type, message, time: new Date().getTime() };
			setTimeout(() => {
				if (new Date().getTime() - this.toast.time >= 3000) {
					this.toast.message = "";
				}
			}, 3500);
		},
		copyURL() {
			navigator.clipboard.writeText(`${window.location.origin}/${this.roomId}`).then(
				() => this.setToast("Room URL copied 👍", "success"),
				() => console.error("Unable to copy room URL")
			);
		},
		toggleAudio() {
			return this.toggleMedia("audio");
		},
		toggleVideo() {
			return this.toggleMedia("video");
		},
		togglePreCallAudio() {
			this.audioEnabled = !this.audioEnabled;
			this.getPreCallMedia();
		},
		togglePreCallVideo() {
			this.videoEnabled = !this.videoEnabled;
			this.getPreCallMedia();
		},
		endCall() {
			if (call) {
				leaving = call.leave().catch((error) => console.error("Unable to leave cleanly", error));
				call = null;
			}

			// Reset call state
			this.peers = {};
			this.callInitiated = false;
			this.chats = [];
			this.showChat = false;

			// Clean up screen sharing
			this.cleanupScreenShare();

			// Show toast
			this.setToast("Call ended", "success");

			// Re-initialize pre-call preview. Returned so callers can toast a
			// message of their own once the preview has settled.
			return this.getPreCallMedia();
		},
		async handleRoomFull(maxUsers) {
			await this.endCall();
			this.setToast(`This room is full. Up to ${maxUsers} people can join a room.`);
		},
		updateName() {
			window.localStorage.name = this.name;
		},
		formatDate(dateString) {
			const date = new Date(dateString);
			const hours = date.getHours() > 12 ? date.getHours() - 12 : date.getHours();
			return (
				(hours < 10 ? "0" + hours : hours) +
				":" +
				(date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes()) +
				" " +
				(date.getHours() >= 12 ? "PM" : "AM")
			);
		},
		sanitizeString(str) {
			const tagsToReplace = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
			const replaceTag = (tag) => tagsToReplace[tag] || tag;
			const safe_tags_replace = (str) => str.replace(/[&<>]/g, replaceTag);
			return safe_tags_replace(str);
		},
		linkify(str) {
			return this.sanitizeString(str).replace(/(?:(?:https?|ftp):\/\/)?[\w/\-?=%.]+\.[\w/\-?=%]+/gi, (match) => {
				let displayURL = match.trim().replace("https://", "").replace("https://", "");
				displayURL = displayURL.length > 25 ? displayURL.substr(0, 25) + "&hellip;" : displayURL;
				const url = !/^https?:\/\//i.test(match) ? "http://" + match : match;
				return `<a href="${url}" target="_blank" class="link" rel="noopener">${displayURL}</a>`;
			});
		},
		sendChat(e) {
			e.stopPropagation();
			e.preventDefault();

			if (!this.chatMessage.trim()) return;

			if (call && Object.keys(this.peers).length > 0) {
				const message = this.chatMessage.slice(0, MAX_CHAT_LENGTH);
				call.sendChat(message).catch((error) => console.error("Unable to send chat", error));
				this.addChat(this.name, message);
				this.chatMessage = "";
			} else {
				this.setToast("No peers in the room");
			}
		},
		addChat(name, message) {
			this.chats.push({ name, message, date: new Date().toISOString() });
		},
		async enumerateDevices() {
			// Request media permissions and enumerate devices
			try {
				const devices = await navigator.mediaDevices.enumerateDevices();

				this.audioDevices = devices.filter((device) => device.kind === "audioinput");
				this.videoDevices = devices.filter((device) => device.kind === "videoinput");

				this.syncSelectedDevice("audio");
				this.syncSelectedDevice("video");
			} catch (error) {
				console.error("Failed to initialize media devices:", error);
			}
		},
		syncSelectedDevice(kind) {
			// Point the select at whatever the live stream is actually using, so it
			// opens on the device the browser picked by default.
			const devices = kind === "audio" ? this.audioDevices : this.videoDevices;
			const selectedKey = kind === "audio" ? "selectedAudioDeviceId" : "selectedVideoDeviceId";
			const getTracks = kind === "audio" ? "getAudioTracks" : "getVideoTracks";

			const activeDeviceId = this.localMediaStream?.[getTracks]()[0]?.getSettings?.().deviceId;
			const isKnown = (deviceId) => deviceId && devices.some((device) => device.deviceId === deviceId);

			if (isKnown(activeDeviceId)) this[selectedKey] = activeDeviceId;
			else if (!isKnown(this[selectedKey])) this[selectedKey] = devices[0]?.deviceId ?? null;
		},
		getBlankTrack(kind) {
			if (kind === "video") {
				const width = 640,
					height = 480;
				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext("2d");
				ctx.fillStyle = "black";
				ctx.fillRect(0, 0, width, height);
				const stream = canvas.captureStream(5);
				return stream.getVideoTracks()[0];
			} else if (kind === "audio") {
				const ctx = new (window.AudioContext || window.webkitAudioContext)();
				const oscillator = ctx.createOscillator();
				const dst = ctx.createMediaStreamDestination();
				oscillator.connect(dst);
				oscillator.start();
				oscillator.stop(ctx.currentTime + 0.01);
				return dst.stream.getAudioTracks()[0];
			}
			return null;
		},
		getPreCallMedia() {
			mediaReady = this.loadPreCallMedia();
			return mediaReady;
		},
		async loadPreCallMedia() {
			try {
				if (this.localMediaStream) {
					this.localMediaStream.getTracks().forEach((track) => track.stop());
				}
				const constraints = {
					audio: this.audioEnabled
						? this.selectedAudioDeviceId
							? { deviceId: this.selectedAudioDeviceId }
							: true
						: false,
					video: this.videoEnabled
						? this.selectedVideoDeviceId
							? { deviceId: this.selectedVideoDeviceId }
							: true
						: false,
				};
				const stream =
					this.audioEnabled || this.videoEnabled
						? await navigator.mediaDevices.getUserMedia(constraints)
						: new MediaStream();
				// Whatever is off is sent as a blank track, so it can be swapped in later.
				this.localMediaStream = new MediaStream([
					stream.getAudioTracks()[0] ?? this.getBlankTrack("audio"),
					stream.getVideoTracks()[0] ?? this.getBlankTrack("video"),
				]);
				const videoElem = document.getElementById("preCallVideo");
				if (videoElem) {
					videoElem.srcObject = this.localMediaStream;
				}

				// Labels are only exposed once permission is granted, so re-read the
				// device list on every attempt.
				await this.enumerateDevices();
			} catch {
				// If user denies access, create blank tracks as needed
				this.audioEnabled = false;
				this.videoEnabled = false;
				const tracks = [this.getBlankTrack("audio"), this.getBlankTrack("video")];
				this.localMediaStream = new MediaStream(tracks);
				const videoElem = document.getElementById("preCallVideo");
				if (videoElem) {
					videoElem.srcObject = this.localMediaStream;
				}
				await this.enumerateDevices();
				this.setToast("Unable to access camera/mic");
			}
		},
	},
	mounted() {
		if (this.isValidRoom && this.roomId !== "random") this.getPreCallMedia();
	},
}).mount("#app");

// Hang up when the tab closes, so others don't see a frozen tile until the connection
// times out. Trystero does this on beforeunload, which mobile Safari often skips.
window.addEventListener("pagehide", () => call?.leave());

// A page restored from the back/forward cache comes back after hanging up.
window.addEventListener("pageshow", (e) => {
	if (e.persisted) window.location.reload();
});

// Unregister any previously installed service worker (caching removed)
if ("serviceWorker" in navigator) {
	navigator.serviceWorker.getRegistrations().then((registrations) => {
		registrations.forEach((registration) => registration.unregister());
	});
}
