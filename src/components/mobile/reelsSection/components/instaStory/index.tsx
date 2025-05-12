import { useCallback, useEffect, useRef, useState } from 'react';

import StoryInfoBar from '../../infoBar';
import HlsPlayer from '../hlsPlayer';
import StoryProgressBar from '../storyProgressBar';

import { storyStyles } from './styles';

const InstaStory: React.FC<{
	reelIndex: number;
	stories: any[];
	closeHandler: () => void;
}> = ({ reelIndex, stories, closeHandler }) => {
	const videoRef = useRef<HTMLVideoElement>(null);
	const overlayRef = useRef<HTMLDivElement>(null);
	const [playingStoryIndex, setPlayingStoryIndex] = useState(reelIndex);
	const [isPlaying, setIsPlaying] = useState(true);
	const LEFT_AREA_BUFFER = Math.max(100, window.innerWidth * 0.25);

	useEffect(() => {
		const overlayEl = overlayRef.current;
		let longPressTimer: ReturnType<typeof setTimeout>;
		const LONG_PRESS_DURATION = 250;
		let touchStartX = 0;

		const handleTouchStart = (e: TouchEvent) => {
			touchStartX = e.touches[0].clientX;

			longPressTimer = setTimeout(() => {
				longPressTimer = null as any;
				onLongPress();
			}, LONG_PRESS_DURATION);
		};

		const handleTouchEnd = () => {
			if (longPressTimer) {
				clearTimeout(longPressTimer);
				onClick(touchStartX);
			} else {
				setIsPlaying(true);
			}
		};

		const handleTouchCancel = () => {
			clearTimeout(longPressTimer);
		};

		const onClick = (x: number) => {
			if (x >= 0 && x <= LEFT_AREA_BUFFER) {
				clickedLeft();
			} else {
				clickedRight();
			}
		};

		const onLongPress = () => {
			setIsPlaying(false);
		};

		const clickedLeft = () => {
			prevReel();
		};

		const clickedRight = () => {
			nextReel();
		};

		if (overlayEl) {
			overlayEl.addEventListener('touchstart', handleTouchStart);
			overlayEl.addEventListener('touchend', handleTouchEnd);
			overlayEl.addEventListener('touchcancel', handleTouchCancel);
		}

		return () => {
			if (overlayEl) {
				overlayEl.removeEventListener('touchstart', handleTouchStart);
				overlayEl.removeEventListener('touchend', handleTouchEnd);
				overlayEl.removeEventListener('touchcancel', handleTouchCancel);
			}
		};
	}, []);

	const nextReel = useCallback(() => {
		setPlayingStoryIndex(prev => {
			if (prev + 1 === stories.length) {
				closeHandler();
				return prev;
			}

			return prev + 1;
		});
	}, []);

	const prevReel = useCallback(() => {
		setPlayingStoryIndex(prev => (prev > 0 ? prev - 1 : prev));
	}, []);

	const story = stories[playingStoryIndex];
	const styles = storyStyles();

	return (
		<div className={styles.storyContainer}>
			<HlsPlayer
				thumbnail={story.poster.url}
				src={story.url}
				videoRef={videoRef}
				isPlaying={isPlaying}
				onEnded={nextReel}
				muted={false}
			/>
			<div className={styles.storyProgressContainer}>
				<div
					className={styles.storyProgress}
					style={{
						opacity: isPlaying ? 1 : 0,
					}}
				>
					<StoryProgressBar
						key={`story-progress-${playingStoryIndex}`}
						videoRef={videoRef}
					/>
				</div>
			</div>

			<div className={styles.storyInteractionsOverlay}>
				<div
					ref={overlayRef}
					className={styles.storyInteractionsItem}
				/>
				<StoryInfoBar
					profileImageUrl={story.creatorInfo.profileImage}
					name={story.creatorInfo.name}
					instaId={story.creatorInfo.instaId}
				/>
			</div>
		</div>
	);
};
export default InstaStory;
