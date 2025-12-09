/**
 * Audio file paths
 */
export const AUDIO_ASSETS = {
	VERIFICATION: {
		SUCCESS: '/static/audio/verification/Success.mp3',
	},
} as const;

/**
 * Global cache for preloaded audio elements
 */
const audioCache = new Map<string, HTMLAudioElement>();

/**
 * Preload audio file into cache
 */
export const preloadAudio = (audioPath: string): Promise<void> => {
	if (audioCache.has(audioPath)) {
		return Promise.resolve();
	}

	return new Promise((resolve, reject) => {
		const audio = new Audio(audioPath);
		audio.preload = 'auto';

		const onReady = () => {
			audioCache.set(audioPath, audio);
			cleanup();
			resolve();
		};

		const onError = () => {
			cleanup();
			reject(new Error(`Failed to load: ${audioPath}`));
		};

		const cleanup = () => {
			audio.removeEventListener('canplaythrough', onReady);
			audio.removeEventListener('error', onError);
		};

		audio.addEventListener('canplaythrough', onReady);
		audio.addEventListener('error', onError);
		audio.load();
	});
};

/**
 * Play cached audio with specified volume
 */
export const playAudioFromCache = async (
	audioPath: string,
	volume: number,
): Promise<void> => {
	const audio = audioCache.get(audioPath);
	if (!audio) return;

	audio.currentTime = 0; // Reset to start
	audio.volume = Math.max(0, Math.min(1, volume));
	await audio.play();
};
