import { memo, useEffect, useRef } from 'react';

import { Text } from '@headout/eevee';

import Image from 'Components/common/image';

import { InstagramIconSvg, PlaySvg } from 'Assets/commonSvgs';

import useOnScreen from 'Hooks/useOnScreen';

import HlsPlayer from '../hlsPlayer';

import { reelTileStyles } from './styles';
import type { TReelTileProps } from './types';

const ReelTile = ({
	poster,
	openReelPopup,
	creatorId,
	reelInfo,
	isPlaying,
	removeFromPlayableReels,
	addToPlayableReels,
	reelIndex,
	onEnded,
}: TReelTileProps) => {
	const styles = reelTileStyles();
	const videoRef = useRef<HTMLVideoElement>(null);
	const reelContainerRef = useRef<HTMLDivElement>(null);
	const isReelVisible = useOnScreen({
		ref: reelContainerRef,
		options: {
			threshold: 0.5,
		},
	});

	useEffect(() => {
		if (isReelVisible) {
			addToPlayableReels(reelIndex);
		} else {
			removeFromPlayableReels(reelIndex);
		}
	}, [isReelVisible]);

	return (
		<div
			ref={reelContainerRef}
			onClick={openReelPopup}
			className={styles.tileContainer}
		>
			<div className={styles.mediaContainer}>
				<HlsPlayer
					src={reelInfo.previewUrl}
					thumbnail={poster.url}
					videoRef={videoRef}
					onEnded={onEnded}
					isPlaying={isPlaying}
					muted={true}
				/>
				<div className={styles.overlayRectangle} />
				<div className={styles.viewsCount}>
					<PlaySvg />
					<Text
						color={'semantic.text.white'}
						textStyle={'Semantics/UI Label/Small (Heavy)'}
					>
						{reelInfo.viewsCount ?? '200k'} views
					</Text>
				</div>
			</div>
			<div className={styles.reelBottomContainer}>
				<Text
					color={'semantic.text.grey.1'}
					textStyle={'Semantics/Subheading/Regular'}
					className={styles.reelHeading}
				>
					{reelInfo.header.heading}
				</Text>
				<div className={styles.creatorProfileContainer}>
					<div className={styles.creatorProfileImgWrapper}>
						<Image
							src={reelInfo.creatorInfo.profileImage}
							width={27}
							height={27}
							alt={poster.alt}
						/>
						<InstagramIconSvg />
					</div>

					<div className={styles.creatorProfile}>
						<Text
							color={'semantic.text.grey.2'}
							textStyle={'Semantics/UI Label/Small (Heavy)'}
							className={styles.creatorName}
						>
							{creatorId}
						</Text>
						<Text
							color={'semantic.text.grey.3'}
							textStyle={'Semantics/UI Label/Extra Small'}
						>
							{reelInfo.creatorInfo.followers} followers
						</Text>
					</div>
				</div>
			</div>
		</div>
	);
};

export default memo(ReelTile, (prevProps, nextProps) => {
	return prevProps.isPlaying === nextProps.isPlaying;
});
