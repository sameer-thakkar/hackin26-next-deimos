/* eslint-disable jsx-a11y/media-has-caption */
import React, { Component, useEffect, useRef, useState } from 'react';
import Plyr from 'plyr';

import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import useOnScreen from 'Hooks/useOnScreen';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import 'plyr/dist/plyr.css';

import type { IYoutubeVideoProps } from './interface';
import { StyledContainer, StyledVideoContainer } from './style';

class VideoErrorBoundary extends Component<
	{ children: React.ReactNode },
	{ hasError: boolean }
> {
	constructor(props: { children: React.ReactNode }) {
		super(props);
		this.state = { hasError: false };
	}
	static getDerivedStateFromError() {
		return { hasError: true };
	}
	componentDidCatch(error: any, info: any) {
		sendCoralogixLog({
			title: 'YoutubeVideoContainer',
			severity: 'ERROR',
			metaData: {
				error,
				info,
			},
		});
	}
	render() {
		if (this.state.hasError) {
			return (
				<Box
					className={css({
						height: '100%',
						width: '100%',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						textStyle: 'ui.label.medium',
					})}
				>
					Something went wrong with the video.
				</Box>
			);
		}
		return this.props.children;
	}
}

const YoutubeVideoContainer = ({
	videoUrl,
	thumbnailUrl,
	loop,
	fullscreenOnPlay,
	onStart,
	onPlay,
	onPause,
	onReady,
	autoplay = false,
	containerClass = '',
}: IYoutubeVideoProps) => {
	const [isPlaying, setIsPlaying] = useState(autoplay);
	const [isSeeking, setIsSeeking] = useState(false);

	const containerRef = useRef<HTMLDivElement>(null);
	const ref = useRef<HTMLVideoElement>(null);
	const plyr = useRef<Plyr>();

	const isOnScreen = useOnScreen({
		ref: containerRef,
		options: { threshold: 0.5 },
	});

	useEffect(() => {
		try {
			if (!ref.current || plyr.current) return;
			const isWebview = PlatformUtils.isWebview();
			const controls = [
				'play-large',
				'play',
				'progress',
				'current-time',
				'duration',
				'captions',
				'settings',
				'fullscreen',
			];
			if (!isWebview) controls.push('mute', 'volume');
			const player = new Plyr(ref.current, {
				loop: { active: loop ?? false },
				fullscreen: { fallback: true, iosNative: false },
				autoplay,
				muted: isWebview,
				controls,
				youtube: {
					autoplay: autoplay ? 1 : 0,
					disablekb: 1,
					enablejsapi: 1,
					modestbranding: 1,
					rel: 0,
					showinfo: 0,
					mute: isWebview ? 1 : 0,
					origin: getBaseUrl(),
				},
			});
			player.source = {
				type: 'video',
				sources: [
					{
						src: videoUrl,
						provider: 'youtube',
					},
				],
			};
			player.once('playing', () => {
				onStart?.();
			});
			player.on('ready', event => {
				if (thumbnailUrl) player.poster = thumbnailUrl;
				onReady?.(event);
			});
			player.on('play', () => {
				setIsPlaying(true);
				onPlay?.();
			});
			let timeout: NodeJS.Timeout | null;
			player.on('pause', () => {
				timeout = setTimeout(() => {
					if (isSeeking || player.seeking || player.playing) return;
					const { enabled, active, exit } = player.fullscreen;
					if (fullscreenOnPlay && enabled && active) exit();
					setIsPlaying(false);
					onPause?.();
				}, 300);
			});
			player.on('exitfullscreen', () => {
				player.pause();
				setIsPlaying(false);
			});
			player.once('controlsshown', () => {
				const timeline = document.querySelector<HTMLInputElement>(
					'input[data-plyr="seek"]',
				);
				if (timeline) {
					const alertSeeking = () => {
						if (timeout) {
							clearTimeout(timeout);
							timeout = null;
						}
						setIsSeeking(true);
					};
					const alertNotSeeking = () => {
						setIsSeeking(false);
					};
					timeline.onmousedown = alertSeeking;
					timeline.ontouchstart = alertSeeking;
					timeline.onmouseup = alertNotSeeking;
					timeline.ontouchend = alertNotSeeking;
				}
				if (isWebview) {
					player.muted = true;
				}
			});
			plyr.current = player;
		} catch (error) {
			sendCoralogixLog({
				title: 'YoutubeVideoContainer',
				severity: 'ERROR',
				metaData: {
					error,
				},
			});
		}
	}, [ref]);

	useEffect(() => {
		if (containerRef.current && !isOnScreen) plyr?.current?.pause();
	}, [isOnScreen]);

	return (
		<StyledContainer ref={containerRef} className={containerClass}>
			<StyledVideoContainer $isPlaying={isPlaying}>
				<video ref={ref} />
			</StyledVideoContainer>
		</StyledContainer>
	);
};

const YoutubeVideo = (props: IYoutubeVideoProps) => (
	<VideoErrorBoundary>
		<YoutubeVideoContainer {...props} />
	</VideoErrorBoundary>
);

export default YoutubeVideo;
