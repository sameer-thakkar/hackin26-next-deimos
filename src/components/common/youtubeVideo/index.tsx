/* eslint-disable jsx-a11y/media-has-caption */
import { useEffect, useRef, useState } from 'react';
import Plyr from 'plyr';

import { PlaySvg } from 'Assets/commonSvgs';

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

	const ref = useRef<HTMLVideoElement>();
	const plyr = useRef<Plyr>();

	useEffect(() => {
		if (!ref.current || plyr.current) return;

		const player = new Plyr(ref.current, {
			loop: { active: loop },
			fullscreen: { fallback: true, iosNative: false },
			autoplay: true,
			youtube: {
				autoplay: 0,
				disablekb: 1,
				enablejsapi: 1,
				modestbranding: 1,
				rel: 0,
				showinfo: 0,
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
			timeline.onmousedown = () => setIsSeeking(true);
			timeline.ontouchstart = () => setIsSeeking(true);
			timeline.onmouseup = () => setIsSeeking(false);
			timeline.ontouchend = () => setIsSeeking(false);
		});

		plyr.current = player;
	}, [ref]);

	useEffect(() => {
		const seeking = isSeeking || plyr.current.seeking;
		if ((playerState === 2 || playerState === 0) && !seeking) {
			if (
				fullscreenOnPlay &&
				plyr.current.fullscreen.enabled &&
				plyr.current.fullscreen.active
			)
				plyr.current.fullscreen.exit();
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
			<StyledCarouselContainer $isPlaying={isPlaying}>
				{children}
			</StyledCarouselContainer>
			<StyledVideoContainer $isPlaying={isPlaying}>
				<video ref={ref} />
			</StyledVideoContainer>
			<StyledBigPlayButton onClick={play} $isPlaying={isPlaying}>
				<PlaySvg />
			</StyledBigPlayButton>
		</>
	);
};

export default YoutubeVideo;
