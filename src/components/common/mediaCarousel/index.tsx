import React, { useEffect, useState } from 'react';
import Carousel from 'nuka-carousel';

import type { CollectionVideo } from 'Containers/mobile/collectionsPage';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import Image from '../image';
import SwiperIndicator from '../swiperIndicator';
// #TODO: Lazy load Video when using for product cards across the page
import Video from '../video';

import { StyledArrowButton, StyledContainer } from './style';

const stopPropagation = (fn: any) => {
	return (e: any) => {
		e.stopPropagation();
		fn(e);
	};
};

type ImageObj = {
	url: string;
	altText?: string;
	alt?: string;
	title?: string;
};
type Props = {
	id: string | number;
	images: Array<ImageObj>;
	video: CollectionVideo;
	width?: number;
	height?: number;
};

const ProductCardMediaCarousel = ({
	id,
	images,
	video,
	width,
	height,
}: Props) => {
	const [currentIndex, setCurrentIndex] = useState(0);
	useEffect(() => {
		if (!currentIndex && !video?.url) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.VIDEO.PRODUCT_CARD_IMAGE_VIEWED,
				Ranking: 1,
				[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
			});
		}
	}, []);

	const onSlide = (index: any) => {
		setCurrentIndex(index);

		trackEvent({
			eventName: ANALYTICS_EVENTS.VIDEO.PRODUCT_CARD_IMAGE_VIEWED,
			Ranking: index + 1,
			[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
		});
	};

	return (
		<StyledContainer onClick={e => e.stopPropagation()}>
			<Carousel
				renderCenterRightControls={({ nextSlide }) => {
					return (
						<StyledArrowButton onClick={stopPropagation(nextSlide)}>
							<ChevronRightSvg />
						</StyledArrowButton>
					);
				}}
				renderCenterLeftControls={({ previousSlide }) => {
					return (
						<StyledArrowButton
							className='prev-button'
							onClick={stopPropagation(previousSlide)}
						>
							<ChevronRightSvg />
						</StyledArrowButton>
					);
				}}
				renderBottomCenterControls={({ currentSlide }) => (
					<SwiperIndicator
						activeIndex={currentSlide}
						total={images.length}
						size={1}
						limit={Math.min(5, images.length)}
					/>
				)}
				dragThreshold={0.2}
				slidesToShow={1}
				cellSpacing={0}
				wrapAround
				afterSlide={onSlide}
				adaptiveHeight={true}
			>
				{images.map((image, i) =>
					video?.url && i === 0 ? (
						<Video
							key={'video-0'}
							url={video.url}
							fallbackImage={video.fallbackImage}
							width={width}
							height={height}
							currentlyPlaying={currentIndex === 0}
							eventTracking={true}
						/>
					) : (
						<Image
							key={`image-${i}`}
							className='core-carousel-image'
							src={image.url}
							width={width}
							height={height}
							// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
							alt={image?.altText || image?.alt}
							title={image?.title}
							layout={'responsive'}
							priority={!video?.url && i === 0}
						/>
					),
				)}
			</Carousel>
		</StyledContainer>
	);
};

export default ProductCardMediaCarousel;
