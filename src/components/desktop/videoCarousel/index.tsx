import React, { FunctionComponent } from 'react';
import dynamic from 'next/dynamic';

import { Swiper } from 'Components/common/customSwiper';
import Image from 'Components/common/image';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import { IYoutubeVideoProps } from 'Components/common/youtubeVideo/interface';
import {
	IImageCarouselProps,
	IVideoCarousel,
} from 'Components/desktop/videoCarousel/interface';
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

const ImageCarousel = ({ imageComps }: IImageCarouselProps) => {
	return (
		<CarouselWrapper>
			<Swiper nextPrevControls='show' loop autoPlay paginationDots>
				{imageComps}
			</Swiper>
		</CarouselWrapper>
	);
};

/**
 * this carousel handles the full banner
 * video carousel for product pages
 * @NOTE: this is an experiment showing YouTube
 * videos to the user
 */

const VideoCarousel: React.FC<IVideoCarousel> = props => {
	const {
		videoUrl,
		images,
		className,
		width,
		height,
		trackExperienceVideoViewed,
		trackExperienceImageScrolled,
	} = props;
	const [loadedIndexes, setLoadedIndexes] = React.useState([0]);
	const [activeIndex, setActiveIndex] = React.useState(0);

	const onIndexChange = (index: number, deliberate = false) => {
		setActiveIndex(index);
		setLoadedIndexes([...loadedIndexes, index]);
		if (deliberate) {
			trackExperienceImageScrolled(index + 1);
		}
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
			style={{ objectFit: 'cover' }}
		/>
	));

	return (
		<VideoCarouselWrapper className={className}>
			<RenderOneOf positionalConditions={[!videoUrl, videoUrl]} noDefault>
				<ImageCarousel
					onIndexChange={onIndexChange}
					imageComps={imageComps}
				/>
				<YoutubeVideo
					videoUrl={videoUrl || ''}
					loop
					onStart={trackExperienceVideoViewed}
				>
					<ImageCarousel
						onIndexChange={onIndexChange}
						imageComps={imageComps}
					/>
				</YoutubeVideo>
			</RenderOneOf>
		</VideoCarouselWrapper>
	);
};

export default VideoCarousel;
