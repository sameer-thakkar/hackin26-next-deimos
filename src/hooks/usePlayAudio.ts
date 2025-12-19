import { useEffect } from 'react';

import { playAudioFromCache, preloadAudio } from 'Utils/audio';

/**
 * Hook to play audio with automatic preloading and optional delay
 */
export const usePlayAudio = ({
	audioPath,
	delay = 0,
	volume = 1,
}: {
	audioPath: string;
	delay?: number;
	volume?: number;
}) => {
	useEffect(() => {
		let timeoutId: NodeJS.Timeout;

		const init = async () => {
			// Ensure audio is loaded
			await preloadAudio(audioPath);

			// Play after delay
			timeoutId = setTimeout(() => {
				playAudioFromCache(audioPath, volume);
			}, delay);
		};

		init();

		return () => clearTimeout(timeoutId);
	}, [audioPath, delay, volume]);
};
