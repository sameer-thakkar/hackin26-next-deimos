import React, { useEffect, useRef, useState } from 'react';

import Image from 'Components/common/image';

import { PlaySvg } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import Conditional from '../conditional';

import { PlayButton, StyledVideo, VideoContainer } from './style';

type ImageObj = {
	url?: string;
	altText?: string;
	title?: string;
};

interface VideoTypeProps {
	url: string;
	fallbackImage?: ImageObj;
	isMuted?: boolean;
	shouldAutoPlay?: boolean;
	isLooped?: boolean;
	width?: number;
	height?: number;
	currentlyPlaying?: boolean;
	isBanner?: boolean;
	responsive?: boolean;
	eventTracking: boolean;
	useVideoPoster?: boolean;
}

let isDesktop = PlatformUtils.isDesktop();
let autoPlayTracked = false;
let appMountTime = null;
const Video: React.FC<VideoTypeProps> = ({
	url,
	fallbackImage,
	isLooped = true,
	isMuted = true,
	shouldAutoPlay = true,
	currentlyPlaying = true /* relevant only when autoplay is false */,
	width,
	height,
	isBanner,
	responsive,
	eventTracking,
	useVideoPoster = false,
}) => {
	const videoRef = useRef(null as HTMLVideoElement);
	const [isAutoplayDisabled, setIsAutoplayDisabled] = useState(false);
	const [isPaused, setIsPaused] = useState(true);
	const [videoLoaded, setVideoLoaded] = useState(false);

	useEffect(() => {
		appMountTime = new Date().getTime();
	}, []);

	useEffect(() => {
		if (videoLoaded) return;

		const videoElement = videoRef.current;
		const videoSource = videoElement.children[0] as HTMLSourceElement;
		videoSource.src = videoSource.dataset.src;
		videoElement.load();

		const trackAutoPlay = () => {
			if (autoPlayTracked && !isAutoplayDisabled) return;
			autoPlayTracked = true;

			const videoStartTime = new Date().getTime();
			const videoAutoPlayTime = videoStartTime - appMountTime;

			eventTracking &&
				trackEvent({
					eventName: ANALYTICS_EVENTS.VIDEO.AUTOPLAY_STARTED,
					[ANALYTICS_PROPERTIES.AUTOPLAY_LOAD_TIME]:
						videoAutoPlayTime / 1000,
				});
		};

		const startVideoAutoPlay = async e => {
			setVideoLoaded(true);

			try {
				if (currentlyPlaying) {
					await e.target.play();
					setIsPaused(false);
					setIsAutoplayDisabled(false);
					trackAutoPlay();
				}
			} catch (error) {
				setIsAutoplayDisabled(true);
				setIsPaused(true);
				eventTracking &&
					trackEvent({
						eventName: ANALYTICS_EVENTS.VIDEO.AUTOPLAY_FAILED,
					});
			}
		};

		videoElement.addEventListener('loadeddata', startVideoAutoPlay);
		return () =>
			videoElement.removeEventListener('loadeddata', startVideoAutoPlay);
	}, [currentlyPlaying, eventTracking, isAutoplayDisabled, videoLoaded]);

	useEffect(() => {
		if (!videoLoaded) return;

		if (currentlyPlaying) {
			videoRef.current.play();
		} else {
			videoRef.current.pause();
		}
		setIsPaused(!currentlyPlaying);
	}, [currentlyPlaying, videoLoaded]);

	const handleVideoClick = e => {
		e.stopPropagation();

		if (isPaused) {
			setIsPaused(false);
			eventTracking &&
				trackEvent({
					eventName: ANALYTICS_EVENTS.VIDEO.PLAYED,
					[ANALYTICS_PROPERTIES.POSITION]: isBanner
						? ANALYTICS_PROPERTIES.BANNER
						: ANALYTICS_PROPERTIES.PRODUCT_CARD,
				});
		} else {
			eventTracking &&
				trackEvent({
					eventName: ANALYTICS_EVENTS.VIDEO.DEAD_CLICK,
				});
		}
	};

	const { url: fallbackImageUrl, altText: imageAltText } =
		fallbackImage ?? {};

	return (
		<VideoContainer
			className={'video-container'}
			$fadeInVideo={videoLoaded}
			$isDesktop={isDesktop}
			width={width}
			height={height}
			$responsive={responsive}
		>
			<Conditional if={!!fallbackImage && !useVideoPoster}>
				<Image
					src={fallbackImageUrl}
					width={width}
					height={height}
					alt={imageAltText}
					onClick={handleVideoClick}
					layout={responsive ? undefined : 'responsive'}
					priority={true}
				/>
			</Conditional>
			<Conditional if={isAutoplayDisabled && isPaused}>
				<PlayButton onClick={handleVideoClick}>
					<PlaySvg />
				</PlayButton>
			</Conditional>
			<StyledVideo
				ref={videoRef}
				autoPlay={shouldAutoPlay}
				muted={isMuted}
				playsInline
				disablePictureInPicture
				onClick={handleVideoClick}
				loop={isLooped}
				width={width}
				height={height}
				poster={useVideoPoster && fallbackImageUrl}
				$responsive={responsive}
			>
				<source data-src={url} type={'video/mp4'} />
			</StyledVideo>
		</VideoContainer>
	);
};

export default Video;
