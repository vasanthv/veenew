import { joinRoom } from "../vendor/trystero.js";

// Namespaces our rooms on the public relays. Everyone in a call must share it, so it
// follows the address the app runs on: a room on localhost, a preview site or someone
// else's copy is never the same room as one on the live site.
const APP_ID = `veenew-${window.location.hostname}`;

// A mesh has everyone connect to everyone else, so each extra peer costs every
// other peer another upload and download stream. Rooms are capped to keep that workable.
const MAX_USERS = 6;

// How many public relays to announce ourselves on. Any one of them can be down or
// slow, and two people only need one in common, so use more than Trystero's default of 5.
const RELAY_COUNT = 12;

// STUN servers tell a browser its own public address, so others can reach it. These are
// added to Trystero's defaults (Google and Cloudflare). Each one slows connecting a
// little, so add another only if it brings a new provider.
const STUN_SERVERS = [
	{ urls: "stun:stun.relay.metered.ca:80" },
	{ urls: "stun:global.stun.twilio.com:3478" },
	{ urls: "stun:stun.nextcloud.com:443" },
	{ urls: "stun:stun.sipgate.net:3478" },
];

// When two people can't connect directly, their encrypted call is relayed through these
// TURN servers instead. The credentials are visible to anyone, as they must be in a frontend app:
// if someone else uses up the quota, rotate them in the Metered dashboard.
const TURN_CREDENTIALS = { username: "3ba485bee1f0b3b6cb46958b", credential: "OCJtcDPtoOQhNvur" };
const TURN_SERVERS = [
	{ urls: "turn:global.relay.metered.ca:80", ...TURN_CREDENTIALS },
	{ urls: "turn:global.relay.metered.ca:80?transport=tcp", ...TURN_CREDENTIALS },
	{ urls: "turn:global.relay.metered.ca:443", ...TURN_CREDENTIALS },
	{ urls: "turns:global.relay.metered.ca:443?transport=tcp", ...TURN_CREDENTIALS },
];

const MAX_NAME_LENGTH = 50;

const VOLUME_THRESHOLD = 24;
const AUDIO_WINDOW_SIZE = 256;

/**
 * Joins a call. Trystero introduces the peers to each other over public Nostr
 * relays; after that audio, video and chat all go directly between browsers,
 * or through a TURN server when a network blocks that.
 *
 * @param {object} options
 * @param {string} options.roomId
 * @param {string} options.name - Our display name, sent along with our stream.
 * @param {MediaStream} options.stream - Our camera and microphone. Must have one audio and one video track,
 *   blank if need be: Chrome can fail to negotiate a call when the two sides send different kinds.
 * @param {number} options.maxChatLength - Longer incoming messages are cut to this.
 * @param {(peerId: string) => void} options.onPeerJoin
 * @param {(peerId: string) => void} options.onPeerLeave
 * @param {(peerId: string, stream: MediaStream, name: string) => void} options.onStream
 * @param {(peerId: string, isTalking: boolean) => void} options.onTalking
 * @param {(peerId: string, message: string) => void} options.onChat
 * @param {(maxUsers: number) => void} options.onRoomFull
 * @param {(code: string) => void} options.onConnectionError
 */
export const joinCall = (options) => {
	const { roomId, name, stream, maxChatLength } = options;

	const room = joinRoom(
		{
			appId: APP_ID,
			maxUsers: MAX_USERS,
			relayConfig: { redundancy: RELAY_COUNT },
			// Despite the name, this takes STUN servers too, and keeps Trystero's defaults.
			turnConfig: [...STUN_SERVERS, ...TURN_SERVERS],
			// No accounts, so nothing about the user is worth keeping between visits.
			identity: "none",
		},
		roomId
	);
	const chat = room.makeAction("chat");
	const talkingDetectors = new Map();

	const stopDetector = (peerId) => {
		talkingDetectors.get(peerId)?.stop();
		talkingDetectors.delete(peerId);
	};

	room.onPeerJoin(({ peerId }) => {
		options.onPeerJoin(peerId);
		room
			.addStream(stream, { target: peerId, metadata: { name } })
			.catch((error) => console.error("Unable to send stream", error));
	});

	room.onPeerLeave(({ peerId }) => {
		stopDetector(peerId);
		options.onPeerLeave(peerId);
	});

	room.onPeerStream((peerStream, { peerId, metadata }) => {
		options.onStream(peerId, peerStream, String(metadata?.name ?? "").slice(0, MAX_NAME_LENGTH));

		stopDetector(peerId);
		talkingDetectors.set(
			peerId,
			detectTalking(peerStream, (isTalking) => options.onTalking(peerId, isTalking))
		);
	});

	chat.onMessage((message, { peerId }) => {
		if (typeof message !== "string" || !message.trim()) return;
		options.onChat(peerId, message.slice(0, maxChatLength));
	});

	room.onError((error) => {
		console.error("Call error", error);
		if (error.code === "room-full") {
			// People already in the call see this too. Only someone with no peers was turned away.
			if (!Object.keys(room.getPeers()).length) options.onRoomFull(MAX_USERS);
		} else if (error.code === "relay-failed" || error.code === "peer-connect-failed") {
			options.onConnectionError(error.code);
		}
	});

	return {
		sendChat: (message) => chat.send(message),
		// Swaps a track we are already sending, without renegotiating.
		replaceTrack: (oldTrack, newTrack) => room.replaceTrack(oldTrack, newTrack),
		leave: () => {
			[...talkingDetectors.keys()].forEach(stopDetector);
			return room.leave();
		},
	};
};

// Adapted from https://www.linkedin.com/pulse/webrtc-active-speaker-detection-nilesh-gawande/
const detectTalking = (stream, onChange) => {
	const audioContext = new AudioContext();
	const analyser = audioContext.createAnalyser();
	analyser.fftSize = AUDIO_WINDOW_SIZE;
	audioContext.createMediaStreamSource(stream).connect(analyser);
	const levels = new Uint8Array(analyser.frequencyBinCount);
	let frame;

	const measure = () => {
		analyser.getByteFrequencyData(levels);
		const averageVolume = levels.reduce((total, level) => total + level, 0) / levels.length;
		onChange(averageVolume > VOLUME_THRESHOLD);
		frame = requestAnimationFrame(measure);
	};
	measure();

	return {
		stop: () => {
			cancelAnimationFrame(frame);
			audioContext.close().catch(() => {});
		},
	};
};
