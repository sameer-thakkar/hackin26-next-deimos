import React from 'react';

import { Box } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import Image from 'Components/common/image';
import Video from 'Components/common/video';

import type { THowItWorksSlide } from '../../types';

import { mediaSlideStyles } from './styles';

const MEDIA_WIDTH = 648;
const MEDIA_HEIGHT = 365;

export type TMediaSlideProps = {
	slide: THowItWorksSlide;
	isActive: boolean;
};

const MediaSlide: React.FC<TMediaSlideProps> = ({ slide, isActive }) => {
	const styles = mediaSlideStyles();

	return (
		<Box className={cx(styles.root, isActive && styles.rootActive)}>
			{slide.videoUrl ? (
				<Video
					url={slide.videoUrl}
					fallbackImage={{
						url: slide.imageUrl,
						altText: slide.title,
					}}
					width={MEDIA_WIDTH}
					height={MEDIA_HEIGHT}
					currentlyPlaying={isActive}
					shouldAutoPlay={isActive}
					isLooped
					isMuted
					isBanner
					aria={{
						label: slide.title,
					}}
				/>
			) : (
				<Image
					src={slide.imageUrl}
					alt={slide.title}
					width={MEDIA_WIDTH}
					height={MEDIA_HEIGHT}
					priority={isActive}
					fit='cover'
				/>
			)}
		</Box>
	);
};

export default MediaSlide;
