import React, { useEffect, useRef, useState } from 'react';

import Image from 'Components/common/image';

import { PlaySvg } from 'Assets/commonSvgs';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEFAULT_IMAGE_DENSITY } from 'Constants/constants';

import Conditional from '../conditional';

import { PlayButton, StyledVideo, VideoContainer } from './style';

type ImageObj = {
	url?: string | null;
	altText?: string;
	title?: string;
};

export interface VideoTypeProps {
	url?: string;
	fallbackImage?: ImageObj;
	isMuted?: boolean;
	shouldAutoPlay?: boolean;
	isLooped?: boolean;
	width?: number;
	height?: number;
	currentlyPlaying?: boolean;
	isBanner?: boolean;
	responsive?: boolean;
	eventTracking?: boolean;
	useVideoPoster?: boolean;
	aria?: {
		labelledBy?: string;
		label?: string;
	};
	preventVideoClickEventPropagation?: boolean;
	imageDensity?: number;
	prioritizeImage?: boolean;
	/**
	 * Defers mounting the video until the fallback image has painted. This only
	 * defers correctly when fallbackImage is provided and useVideoPoster is false.
	 */
	deferVideoLoad?: boolean;
}

let isDesktop = PlatformUtils.isDesktop();
let autoPlayTracked = false;
// @ts-expect-error TS(7034): Variable 'appMountTime' implicitly has type 'any' ... Remove this comment to see the full error message
let appMountTime = null;
const Video: React.FC<React.PropsWithChildren<VideoTypeProps>> = ({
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
	aria,
	useVideoPoster = false,
	preventVideoClickEventPropagation = true,
	imageDensity = DEFAULT_IMAGE_DENSITY,
	prioritizeImage = false,
	deferVideoLoad = false,
}) => {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const isMountedRef = useRef(true);
	const [isAutoplayDisabled, setIsAutoplayDisabled] = useState(false);
	const [isPaused, setIsPaused] = useState(true);
	const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
		if (typeof window === 'undefined' || !window.matchMedia) return false;
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	const [videoLoaded, setVideoLoaded] = useState(false);
	const [shouldLoadVideo, setShouldLoadVideo] = useState(!deferVideoLoad);
	const isOnScreen = useOnScreen({
		ref: videoRef,
		options: { threshold: 0.5 },
	});

	useEffect(() => {
		appMountTime = new Date().getTime();
		return () => {
			isMountedRef.current = false;
		};
	}, []);

	useEffect(() => {
		if (typeof window === 'undefined' || !window.matchMedia) return;
		const mediaQuery = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		);
		setPrefersReducedMotion(mediaQuery.matches);
		const handleChange = (event: MediaQueryListEvent) => {
			setPrefersReducedMotion(event.matches);
		};
		mediaQuery.addEventListener?.('change', handleChange);
		return () => {
			mediaQuery.removeEventListener?.('change', handleChange);
		};
	}, []);

	const effectiveAutoPlay = shouldAutoPlay && !prefersReducedMotion;

	useEffect(() => {
		if (videoLoaded) return;
		if (!shouldLoadVideo) return;
		if (!videoRef.current) return;
		const videoElement = videoRef.current;

		const trackAutoPlay = () => {
			if (autoPlayTracked && !isAutoplayDisabled) return;
			autoPlayTracked = true;

			const videoStartTime = new Date().getTime();
			// @ts-expect-error TS(7005): Variable 'appMountTime' implicitly has an 'any' ty... Remove this comment to see the full error message
			const videoAutoPlayTime = videoStartTime - appMountTime;

			eventTracking &&
				trackEvent({
					eventName: ANALYTICS_EVENTS.VIDEO.AUTOPLAY_STARTED,
					[ANALYTICS_PROPERTIES.AUTOPLAY_LOAD_TIME]:
						videoAutoPlayTime / 1000,
				});
		};

		const startVideoAutoPlay = async (e: any) => {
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

		const loadVideo = () => {
			const videoSource = videoElement.children[0] as HTMLSourceElement;
			if (videoSource.src) return;

			// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
			videoSource.src = videoSource.dataset.src;
			videoElement.load();
		};

		videoElement.addEventListener('loadeddata', startVideoAutoPlay);
		loadVideo();

		return () => {
			videoElement.removeEventListener('loadeddata', startVideoAutoPlay);
		};
	}, [
		currentlyPlaying,
		eventTracking,
		isAutoplayDisabled,
		shouldLoadVideo,
		videoLoaded,
	]);

	useEffect(() => {
		if (!videoLoaded || !videoRef.current) return;

		if (currentlyPlaying) {
			videoRef.current
				.play()
				.then(() => {
					setIsPaused(false);
				})
				.catch(() => {
					setIsPaused(true);
				});

			return;
		}

		videoRef.current.pause();
		setIsPaused(true);
	}, [currentlyPlaying, videoLoaded]);

	useEffect(() => {
		if (!videoRef.current) return;

		if (isOnScreen) {
			videoRef.current.play();
		} else {
			videoRef.current.pause();
		}
	}, [isOnScreen]);

	useEffect(() => {
		if (!deferVideoLoad || shouldLoadVideo) return;
		if (fallbackImage && !useVideoPoster) return;

		setShouldLoadVideo(true);
	}, [deferVideoLoad, fallbackImage, shouldLoadVideo, useVideoPoster]);

	const handleVideoClick = (e: any) => {
		if (preventVideoClickEventPropagation) {
			e.stopPropagation();
		}
		videoRef.current?.play();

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
	const handleFallbackImageSettled = () => {
		if (!deferVideoLoad) return;
		// Wait past the next paint so the prioritized fallback image is captured
		// as LCP before the video element enters the DOM and starts painting.
		// If the image fails, this still releases the video from deferred state.
		requestAnimationFrame(() => {
			if (!isMountedRef.current) return;
			setShouldLoadVideo(true);
		});
	};

	return (
		// @ts-expect-error TS(2769): No overload matches this call.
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
					// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
					src={fallbackImageUrl}
					width={width}
					height={height}
					alt={imageAltText || ''}
					onClick={handleVideoClick}
					onLoad={handleFallbackImageSettled}
					onError={handleFallbackImageSettled}
					layout={responsive ? undefined : 'responsive'}
					priority={prioritizeImage}
					density={imageDensity}
				/>
			</Conditional>
			<Conditional if={isAutoplayDisabled && isPaused}>
				<PlayButton onClick={handleVideoClick}>
					<PlaySvg />
				</PlayButton>
			</Conditional>
			<Conditional if={!!url && shouldLoadVideo}>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<StyledVideo
					ref={videoRef}
					autoPlay={effectiveAutoPlay}
					muted={isMuted}
					playsInline
					disablePictureInPicture
					onClick={handleVideoClick}
					loop={isLooped}
					width={width}
					height={height}
					poster={useVideoPoster ? fallbackImageUrl : undefined}
					$responsive={responsive}
					aria-label={aria?.label}
					aria-labelledby={aria?.labelledBy}
				>
					<source data-src={url} type={'video/mp4'} />
				</StyledVideo>
			</Conditional>
		</VideoContainer>
	);
};

export default Video;
