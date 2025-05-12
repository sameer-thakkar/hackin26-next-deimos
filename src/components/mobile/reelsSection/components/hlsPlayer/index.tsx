import { memo, useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

import { hlsPlayerStyles } from './styles';

const HlsPlayer = ({
	src,
	thumbnail,
	videoRef,
	isPlaying = false,
	muted = true,
	onEnded,
}: {
	src: string;
	thumbnail?: string;
	videoRef: React.RefObject<HTMLVideoElement>;
	isPlaying: boolean;
	onEnded?: () => void;
	muted?: boolean;
}) => {
	const hlsInstanceRef = useRef<Hls | null>(null);
	const [isVideoReady, setIsVideoReady] = useState(false);
	const previousSrcRef = useRef<string>('');
	const timeUpdateListenerRef = useRef<any>(null);
	const [showThumbnail, setShowThumbnail] = useState(true);
	const transitionTimeoutRef = useRef<any>(null);
	const videoStartedPlayingRef = useRef(false);

	const isMounted = useRef(true);
	useEffect(() => {
		return () => {
			isMounted.current = false;
			if (transitionTimeoutRef.current) {
				clearTimeout(transitionTimeoutRef.current);
			}
		};
	}, []);

	const safeSetState = (setter: any, value: any) => {
		if (isMounted.current) {
			setter(value);
		}
	};

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		safeSetState(setShowThumbnail, true);
		videoStartedPlayingRef.current = false;

		if (previousSrcRef.current === src && hlsInstanceRef.current) {
			video.muted = muted;
			return;
		}

		previousSrcRef.current = src;

		if (hlsInstanceRef.current) {
			hlsInstanceRef.current.destroy();
			hlsInstanceRef.current = null;
		}

		video.pause();
		video.currentTime = 0;
		video.muted = muted;
		safeSetState(setIsVideoReady, false);

		if (timeUpdateListenerRef.current) {
			video.removeEventListener(
				'timeupdate',
				timeUpdateListenerRef.current,
			);
			timeUpdateListenerRef.current = null;
		}

		timeUpdateListenerRef.current = () => {
			if (!videoStartedPlayingRef.current && video.currentTime > 0) {
				videoStartedPlayingRef.current = true;

				if (transitionTimeoutRef.current) {
					clearTimeout(transitionTimeoutRef.current);
				}

				transitionTimeoutRef.current = setTimeout(() => {
					safeSetState(setShowThumbnail, false);
				}, 10);
			}

			if (video.duration && video.currentTime >= video.duration - 0.5) {
				safeSetState(setShowThumbnail, true);
				if (onEnded) {
					onEnded();
				}

				video.removeEventListener(
					'timeupdate',
					timeUpdateListenerRef.current,
				);
				timeUpdateListenerRef.current = null;
			}
		};

		video.addEventListener('timeupdate', timeUpdateListenerRef.current);

		if (Hls.isSupported()) {
			const hls = new Hls({
				debug: false,
				startLevel: 0,
				maxBufferLength: 30,
				maxMaxBufferLength: 60,
				manifestLoadingTimeOut: 10000,
				manifestLoadingMaxRetry: 4,
				levelLoadingTimeOut: 10000,
				fragLoadingTimeOut: 20000,
				enableWorker: true,
				lowLatencyMode: true,
				progressive: true,
			});

			hlsInstanceRef.current = hls;

			hls.on(Hls.Events.MANIFEST_PARSED, () => {
				safeSetState(setIsVideoReady, true);
			});

			hls.on(Hls.Events.ERROR, (_, data) => {
				if (data.fatal) {
					switch (data.type) {
						case Hls.ErrorTypes.NETWORK_ERROR:
							hls.startLoad();
							break;

						case Hls.ErrorTypes.MEDIA_ERROR:
							hls.recoverMediaError();
							break;
					}
				}
			});

			hls.loadSource(src);
			hls.attachMedia(video);
		} else if (video.canPlayType('application/vnd.apple.mpegurl')) {
			video.src = src;
			video.preload = 'auto';
			video.load();

			const handleCanPlay = () => {
				safeSetState(setIsVideoReady, true);

				video.removeEventListener('canplay', handleCanPlay);
			};

			video.addEventListener('canplay', handleCanPlay);
		}

		const handlePlaying = () => {
			videoStartedPlayingRef.current = true;

			if (transitionTimeoutRef.current) {
				clearTimeout(transitionTimeoutRef.current);
			}

			transitionTimeoutRef.current = setTimeout(() => {
				safeSetState(setShowThumbnail, false);
			}, 50);
		};

		video.addEventListener('playing', handlePlaying);

		const handleEnded = () => {
			safeSetState(setShowThumbnail, true);
			videoStartedPlayingRef.current = false;

			onEnded?.();
		};

		video.addEventListener('ended', handleEnded);

		const handleError = () => {
			safeSetState(setShowThumbnail, true);
		};

		video.addEventListener('error', handleError);

		return () => {
			if (hlsInstanceRef.current) {
				hlsInstanceRef.current.destroy();
				hlsInstanceRef.current = null;
			}

			if (timeUpdateListenerRef.current) {
				video.removeEventListener(
					'timeupdate',
					timeUpdateListenerRef.current,
				);
				timeUpdateListenerRef.current = null;
			}

			video.removeEventListener('ended', handleEnded);
			video.removeEventListener('playing', handlePlaying);
			video.removeEventListener('error', handleError);

			if (transitionTimeoutRef.current) {
				clearTimeout(transitionTimeoutRef.current);
			}
		};
	}, [src, onEnded]);

	useEffect(() => {
		const video = videoRef.current;
		if (!video || !isVideoReady) return;

		const attemptPlay = async () => {
			if (isPlaying) {
				video.muted = muted;

				try {
					await new Promise(resolve => setTimeout(resolve, 50));

					const playPromise = video.play();
					if (playPromise !== undefined) {
						await playPromise;
					}
				} catch (error) {
					video.muted = true;
					await video.play();
				}
			} else {
				video.pause();
			}
		};

		attemptPlay();
	}, [isPlaying, isVideoReady]);

	const styles = hlsPlayerStyles();

	return (
		<div className={styles.hlsPlayerContainer}>
			<video
				ref={videoRef}
				className={styles.video}
				controls={false}
				playsInline
				preload='auto'
				poster={thumbnail}
			>
				<track
					default
					kind='captions'
					srcLang='en'
					src='SUBTITLE_PATH'
				/>
			</video>

			<div
				className={styles.overlayThumbnail}
				style={
					{
						'--backgroundImage': thumbnail
							? `url(${thumbnail})`
							: 'none',
						'--opacity': showThumbnail ? 1 : 0,
						'--backgroundColor': !thumbnail
							? 'rgba(0, 0, 0, 1)'
							: 'transparent',
					} as React.CSSProperties
				}
			/>
		</div>
	);
};

export default memo(HlsPlayer, (prevProps, nextProps) => {
	return (
		prevProps.isPlaying === nextProps.isPlaying &&
		prevProps.src === nextProps.src
	);
});
