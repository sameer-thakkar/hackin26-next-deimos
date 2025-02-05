/* eslint-disable jsx-a11y/media-has-caption */
import { useEffect, useRef, useState } from 'react';
import Plyr from 'plyr';

import useOnScreen from 'Hooks/useOnScreen';
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import 'plyr/dist/plyr.css';

import type { IYoutubeVideoProps } from './interface';
import { StyledContainer, StyledVideoContainer } from './style';

const YoutubeVideo = ({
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
			// if (
			// 	fullscreenOnPlay &&
			// 	player.fullscreen.enabled &&
			// 	!player.fullscreen.active
			// )
			// 	player.fullscreen.enter();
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
	}, [ref]);

	useEffect(() => {
		if (containerRef.current && !isOnScreen) plyr.current?.pause();
	}, [isOnScreen]);

	return (
		<StyledContainer ref={containerRef} className={containerClass}>
			<StyledVideoContainer $isPlaying={isPlaying}>
				<video ref={ref} />
			</StyledVideoContainer>
		</StyledContainer>
	);
};

export default YoutubeVideo;
