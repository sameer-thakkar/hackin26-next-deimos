/* eslint-disable jsx-a11y/media-has-caption */
import { useEffect, useRef, useState } from 'react';
import Plyr from 'plyr';

import { PlaySvg } from 'Assets/commonSvgs';

import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import 'plyr/dist/plyr.css';

import { IYoutubeVideoProps } from './interface';
import {
	StyledBigPlayButton,
	StyledCarouselContainer,
	StyledVideoContainer,
} from './style';

const YoutubeVideo = ({
	videoUrl,
	loop,
	children,
	fullscreenOnPlay,
	onStart,
}: IYoutubeVideoProps) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [playerState, setPlayerState] = useState(-1);
	const [isSeeking, setIsSeeking] = useState(false);
	const [hidePlayButton, setHidePlayButton] = useState(false);

	const ref = useRef<HTMLVideoElement>(null);
	const carouselRef = useRef<HTMLDivElement>(null);
	const playButtonRef = useRef<HTMLButtonElement>(null);
	const plyr = useRef<Plyr>();

	useEffect(() => {
		if (!ref.current || plyr.current) return;

		const isWebview = PlatformUtils.isWebview();

		const player = new Plyr(ref.current, {
			loop: { active: loop ?? false },
			fullscreen: { fallback: true, iosNative: false },
			autoplay: true,
			muted: isWebview,
			youtube: {
				autoplay: 0,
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

		player.on('statechange', ({ detail: { code } }) =>
			setPlayerState(code),
		);

		player.once('playing', () => onStart?.());

		player.once('controlsshown', () => {
			const timeline = document.querySelector<HTMLInputElement>(
				'input[data-plyr="seek"]',
			);
			if (timeline) {
				timeline.onmousedown = () => setIsSeeking(true);
				timeline.ontouchstart = () => setIsSeeking(true);
				timeline.onmouseup = () => setIsSeeking(false);
				timeline.ontouchend = () => setIsSeeking(false);
			}
			if (isWebview) {
				player.muted = true;
				const volumeControls = document.querySelector<HTMLDivElement>(
					'.plyr__controls__item.plyr__volume',
				);
				if (volumeControls) volumeControls.style.display = 'none';
			}
		});

		plyr.current = player;

		['touchstart', 'touchmove', 'touchend'].forEach(event => {
			playButtonRef.current?.addEventListener(event, _ => {
				setHidePlayButton(event !== 'touchend');
			});
		});
	}, [ref]);

	useEffect(() => {
		if (!plyr.current) return;
		const seeking = isSeeking || plyr.current.seeking;
		if ((playerState === 2 || playerState === 0) && !seeking) {
			const { enabled, active, exit } = plyr.current.fullscreen;
			if (fullscreenOnPlay && enabled && active) exit();
			setIsPlaying(false);
		} else if (playerState === 1) {
			if (!isPlaying) setIsPlaying(true);
		}

		return () => {
			setIsPlaying(true);
		};
	}, [playerState, isSeeking, plyr]);

	const play = async () => {
		if (!plyr.current) return;

		await plyr.current.play();
		if (
			fullscreenOnPlay &&
			plyr.current.fullscreen.enabled &&
			!plyr.current.fullscreen.active
		)
			plyr.current.fullscreen.enter();
		setIsPlaying(true);
	};

	return (
		<>
			<StyledCarouselContainer $isPlaying={isPlaying} ref={carouselRef}>
				{children}
				<StyledBigPlayButton
					onClick={play}
					$isPlaying={isPlaying}
					ref={playButtonRef}
					$hide={hidePlayButton}
					aria-label='Play'
				>
					<PlaySvg />
				</StyledBigPlayButton>
			</StyledCarouselContainer>
			<StyledVideoContainer $isPlaying={isPlaying}>
				<video ref={ref} />
			</StyledVideoContainer>
		</>
	);
};

export default YoutubeVideo;
