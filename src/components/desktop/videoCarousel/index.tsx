import { FC, FunctionComponent, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

import { Swiper } from 'Components/common/customSwiper';
import Image from 'Components/common/image';
import PageLoader from 'Components/common/pageLoader';
import { IYoutubeVideoProps } from 'Components/common/youtubeVideo/interface';
import { IVideoCarousel } from 'Components/desktop/videoCarousel/interface';
import {
	CarouselWrapper,
	VideoCarouselWrapper,
} from 'Components/desktop/videoCarousel/style';

const YoutubeVideo = dynamic(
	() =>
		import(
			/* webpackChunkName: 'Youtube' */ 'Components/common/youtubeVideo'
		),
	{
		loading: () => <PageLoader className='video-loader' />,
	},
) as FunctionComponent<IYoutubeVideoProps>;

/**
 * this carousel handles the full banner
 * video carousel for product pages
 */

const VideoCarousel: FC<IVideoCarousel> = props => {
	const {
		videoUrl,
		images,
		className,
		width,
		height,
		trackExperienceVideoViewed,
		trackExperienceImageScrolled,
	} = props;
	const [loadedIndexes, setLoadedIndexes] = useState([0]);
	const [activeIndex, setActiveIndex] = useState(0);
	const [autoplayEnabled, setAutoplayEnabled] = useState(true);

	const onIndexChange = (index: number, deliberate = false) => {
		setActiveIndex(index);
		setLoadedIndexes([...loadedIndexes, index]);
		if (deliberate) {
			trackExperienceImageScrolled(index + 1);
		}
	};

	let imageComps = images.map((image, i) => (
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
			style={{ objectFit: 'cover' }}
		/>
	));

	if (videoUrl) {
		imageComps = [
			<YoutubeVideo
				videoUrl={videoUrl}
				loop
				onStart={() => {
					// console.log('yt:autoplay-start-cb');
					setAutoplayEnabled(false);
					trackExperienceVideoViewed();
				}}
				onPlay={() => {
					// console.log('yt:autoplay-play-cb');
					setAutoplayEnabled(false);
				}}
				onPause={() => {
					// console.log('yt:autoplay-pause-cb');
					setAutoplayEnabled(true);
				}}
			/>,
			...imageComps,
		];
	}

	return (
		<VideoCarouselWrapper className={className}>
			<CarouselWrapper>
				<Swiper
					nextPrevControls='show'
					loop
					paginationDots
					autoPlay={autoplayEnabled}
					pauseAutoPlayOnHover={false}
					onSlideChanged={({ index }) => onIndexChange(index)}
				>
					{imageComps}
				</Swiper>
			</CarouselWrapper>
		</VideoCarouselWrapper>
	);
};

export default VideoCarousel;
