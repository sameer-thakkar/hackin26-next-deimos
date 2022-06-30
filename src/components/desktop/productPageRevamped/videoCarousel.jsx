import React, { useRef } from 'react';
import dynamic from 'next/dynamic';
import styled, { css } from 'styled-components';
import PropTypes from 'prop-types';
import Carousel from './carousel';
import YT from 'Constants/youtube';
import Image from 'Components/common/image';

const Youtube = dynamic(() => import('Components/common/youtubeVideo'));

const VideoCarouselWrapper = styled.div`
	position: relative;
	border-radius: 0.8rem;
	z-index: 0;

	&.column-width {
		width: 100%;
		height: 56em;
		margin: 0 auto 2em auto;
	}

	&.full-width {
		width: 100%;
		padding-bottom: 33.67%;
	}
`;

const isActive = css`
	opacity: 2;
	z-index: 2;
`;
const CarouselWrapper = styled.div`
	border-radius: 0.8rem;

	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	transition: all 0.7s ease;
	${props => props.showVideo && isActive}
`;

const VideoCarouselPlayWrapper = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;

	display: flex;
	align-items: center;
	justify-content: center;

	z-index: 1;
`;

const VideoCarouselPlay = styled.svg`
	width: 8em;
	height: 8em;
	fill: rgba(255, 255, 255, 0.7);
	cursor: pointer;
`;

const VideoWrapper = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	opacity: 0;
	z-index: -1;
	transition: all 0.7s ease;
	div {
		height: 100%;
	}
	${props => props.showVideo && isActive}
`;

/**
 * this carousel handles the full banner
 * video carousel for product pages
 * @NOTE: this is an experiment showing youtube
 * videos to the user
 */

const VideoCarousel = ({
	videoId,
	images,
	className,
	width,
	height,
	trackExperienceVideoViewed,
	trackExperienceImageScrolled,
}) => {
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

VideoCarousel.propTypes = {
	videoId: PropTypes.string,
	images: PropTypes.object,
	className: PropTypes.string,
	width: PropTypes.number,
	height: PropTypes.number,
};

export default VideoCarousel;
