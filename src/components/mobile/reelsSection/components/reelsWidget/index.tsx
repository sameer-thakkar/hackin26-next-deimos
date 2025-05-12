import { useEffect, useRef, useState } from 'react';

import MobileCarousel from 'Components/mobile/mobileCarousel';

import ReelTile from '../reelTile';

import type { TReelWidgetProps } from './types';

const ReelWidget = ({
	carouselRef,
	stories,
	openReelPopup,
}: TReelWidgetProps) => {
	const playableReelsQueueRef = useRef<number[]>([]);
	const activeReelRef = useRef<number>(0);
	const intervalRef = useRef<NodeJS.Timeout | null>(null);
	const [activeReel, setActiveReel] = useState(0);

	const addToPlayableReels = (reelIndex: number) => {
		playableReelsQueueRef.current.push(reelIndex);
	};

	const removeFromPlayableReels = (reelIndex: number) => {
		playableReelsQueueRef.current = playableReelsQueueRef.current.filter(
			index => index !== reelIndex,
		);

		if (activeReelRef.current === reelIndex) {
			startReelIteration();
		}
	};

	useEffect(() => {
		startReelIteration();
		return stopReelIteration;
	}, []);

	const startReelIteration = () => {
		stopReelIteration();
		rotateToNextReel();
		intervalRef.current = setInterval(() => {
			rotateToNextReel();
		}, 7000);
	};

	const stopReelIteration = () => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
		}
	};

	const rotateToNextReel = () => {
		const currentQueue = playableReelsQueueRef.current;
		if (!currentQueue?.length) return;

		const [nextReelIndex, ...restQueue] = currentQueue;

		activeReelRef.current = nextReelIndex;
		setActiveReel(nextReelIndex);

		const updatedQueue = [...restQueue, nextReelIndex];
		playableReelsQueueRef.current = updatedQueue;
	};

	return (
		<MobileCarousel ref={carouselRef} gridSpace='small'>
			{stories.map((story, index) => (
				<ReelTile
					key={index}
					poster={story.poster}
					reelInfo={story}
					openReelPopup={() => openReelPopup(index)}
					creatorId={story.creatorInfo.instaId}
					isPlaying={activeReel === index}
					addToPlayableReels={addToPlayableReels}
					removeFromPlayableReels={removeFromPlayableReels}
					reelIndex={index}
					onEnded={startReelIteration}
				/>
			))}
		</MobileCarousel>
	);
};
export default ReelWidget;
