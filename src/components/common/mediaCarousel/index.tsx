import { useEffect, useState } from 'react';

import type { CollectionVideo } from 'Containers/mobile/collectionsPage';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { Swiper } from '../customSwiper';
import { SwiperSlideChangedCbProps } from '../customSwiper/interface';
import Image from '../image';
// #TODO: Lazy load Video when using for product cards across the page
import Video from '../video';

import { StyledContainer } from './style';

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

	const onSlideChanged = ({ index }: SwiperSlideChangedCbProps) => {
		setCurrentIndex(index);

		trackEvent({
			eventName: ANALYTICS_EVENTS.VIDEO.PRODUCT_CARD_IMAGE_VIEWED,
			Ranking: index + 1,
			[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
		});
	};

	return (
		<StyledContainer onClick={e => e.stopPropagation()}>
			<Swiper
				loop
				onSlideChanged={onSlideChanged}
				paginationDots
				nextPrevControls='show-on-hover'
				nextPrevControlSize='small'
				paginationDotsPosY='calc(100% - 2rem)'
				scrollAnimationTimeMs={280}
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
							aria={{
								label: video.fallbackImage.altText,
							}}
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
			</Swiper>
		</StyledContainer>
	);
};

export default ProductCardMediaCarousel;
