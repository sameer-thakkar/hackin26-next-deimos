import React, { useRef } from 'react';

import Video from 'Components/common/video';

import useOnScreen from 'Hooks/useOnScreen';

import { reelTileStyles } from './styles';

type TProps = {
	videoUrl: string;
	openReelPopup: () => void;
	creatorId: string;
};
const ReelTile = ({ videoUrl, openReelPopup, creatorId }: TProps) => {
	const styles = reelTileStyles();
	const tileRef = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({
		ref: tileRef,
		options: {
			threshold: 0.85,
		},
	});
	return (
		<div
			ref={tileRef}
			onClick={openReelPopup}
			className={styles.tileContainer}
		>
			<div className='inner-border'>
				<Video
					url={videoUrl}
					isMuted
					width={92}
					currentlyPlaying={isOnScreen}
					shouldAutoPlay={false}
				/>
				<div className={styles.videoOverlay}>
					<p className={styles.creatorLabel}>{creatorId}</p>
				</div>
			</div>
		</div>
	);
};

export default ReelTile;
