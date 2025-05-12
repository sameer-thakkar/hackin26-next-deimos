import { useEffect, useState } from 'react';

import { throttle } from 'Utils/gen';

import { progressBarStyles } from './styles';

const StoryProgressBar = ({
	videoRef,
}: {
	videoRef: React.RefObject<HTMLVideoElement>;
}) => {
	const [storyProgress, setStoryProgress] = useState(0);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		const handleTimeUpdate = throttle(() => {
			const currentTime = video.currentTime ?? 0;
			const duration = video.duration;

			if (duration > 0) {
				const progress = currentTime / duration;
				setStoryProgress(progress);
			}
		}, 250);

		video.addEventListener('timeupdate', handleTimeUpdate);

		return () => {
			video.removeEventListener('timeupdate', handleTimeUpdate);
		};
	}, []);

	const styles = progressBarStyles();
	return (
		<div className={styles.storyProgressItem}>
			<div
				className={styles.storyProgressItemInner}
				style={
					{
						'--progressPercentage': storyProgress,
					} as React.CSSProperties
				}
			></div>
		</div>
	);
};

export default StoryProgressBar;
