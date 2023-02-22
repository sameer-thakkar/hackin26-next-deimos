import React, { useRef } from 'react';
import dynamic from 'next/dynamic';

import YT from 'Constants/youtube';

import Carousel from 'Components/desktop/carousel';
import Image from 'Components/common/image';

import {
	CarouselWrapper,
	VideoCarouselPlay,
	VideoCarouselPlayWrapper,
	VideoCarouselWrapper,
	VideoWrapper,
} from 'src/components/desktop/videoCarousel/style';

import { IVideoCarousel } from 'src/components/desktop/videoCarousel/interface';

const Youtube = dynamic(() => import('Components/common/youtubeVideo'));

/**
 * this carousel handles the full banner
 * video carousel for product pages
 * @NOTE: this is an experiment showing YouTube
 * videos to the user
 */

const VideoCarousel: React.FC<IVideoCarousel> = props => {
	const {
		videoId,
		images,
		className,
		width,
		height,
		trackExperienceVideoViewed,
		trackExperienceImageScrolled,
	} = props;
	const [videoReady, setVideoReady] = React.useState(false);
	const [showVideo, setShowVideo] = React.useState(false);
	const [loadedIndexes, setLoadedIndexes] = React.useState([0]);
	const [activeIndex, setActiveIndex] = React.useState(0);

	const videoEvent = useRef(null);

	const onClickPlay = () => {
		if (videoEvent.current) {
			playVideo();
		} else {
			setShowVideo(true);
		}
	};

	const onIndexChange = (index, deliberate) => {
		setActiveIndex(index);
		setLoadedIndexes([...loadedIndexes, index]);
		if (deliberate) {
			trackExperienceImageScrolled(index + 1);
		}
	};

	// handle youtube iframe events
	const onStateChange = e => {
		switch (e.data) {
			case YT.State.ENDED:
				setShowVideo(false);
				break;
			case YT.State.PLAYING:
				trackExperienceVideoViewed();
				setShowVideo(true);
				break;
			case YT.State.PAUSED:
				// @NOTE: called everytime a seek is started
				setShowVideo(false);
				break;
			case YT.State.BUFFERING:
				setShowVideo(true);
				break;
			default:
				break;
		}
	};

	const onVideoReady = e => {
		videoEvent.current = e;
		setVideoReady(true);
		if (showVideo) playVideo();
	};

	const playVideo = () => {
		videoEvent.current.target.playVideo();
	};

	const imageComps = images.map((image, i) => (
		<Image
			key={i}
			className='core-carousel-image'
			src={image?.url}
			width={width}
			height={height}
			alt={image?.alt}
			title={image?.title}
			layout={'fill'}
			priority={loadedIndexes.includes(i) || activeIndex >= i}
		/>
	));

	return (
		<VideoCarouselWrapper className={className}>
			<CarouselWrapper showVideo={showVideo}>
				<Carousel onChange={onIndexChange}>{imageComps}</Carousel>
				{videoId ? (
					<VideoCarouselPlayWrapper>
						<VideoCarouselPlay
							className='video-carousel-play'
							viewBox='0 0 24 24'
							onClick={onClickPlay}
						>
							<path d='M10,16.5V7.5L16,12M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z' />
						</VideoCarouselPlay>
					</VideoCarouselPlayWrapper>
				) : null}
			</CarouselWrapper>
			{videoId ? (
				<VideoWrapper showVideo={showVideo}>
					{/* @ts-expect-error */}
					<Youtube
						videoId={videoId}
						loop={1}
						onReady={onVideoReady}
						onStateChange={onStateChange}
					/>
				</VideoWrapper>
			) : null}
		</VideoCarouselWrapper>
	);
};

export default VideoCarousel;
