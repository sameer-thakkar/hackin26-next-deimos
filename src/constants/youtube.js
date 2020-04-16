/**
 * YouTube constants for the iframe api interaction
 */

const YT = {
	// See state values at https://developers.google.com/youtube/iframe_api_reference#Playback_status
	State: {
		ENDED: 0,
		PLAYING: 1,
		PAUSED: 2,
		BUFFERING: 3,
	},
};

export default YT;
