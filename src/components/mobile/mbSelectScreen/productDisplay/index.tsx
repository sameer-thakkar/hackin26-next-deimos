import { forwardRef, useCallback, useRef, useState } from 'react';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import Image from 'Components/common/image';
import SwiperIndicator from 'Components/common/swiperIndicator';

import { StarSvg } from 'Assets/svg/feedPage';

import { trackEvent } from 'Utils/analytics';
import { truncateNumber } from 'Utils/gen';
import { applyPrimaryColorFromImage } from 'Utils/imageUtils';

import { SELECT_PAGE } from 'Constants/analytics';

import { GalleryImage } from '../photoGallery/GalleryImage';
import { DummyImage } from '../skeletonLoader';

import {
	CarouselContainer,
	PaginatorWrapper,
	ProductDescriptionWrapper,
	ProductDisplayWrapper,
	RatingsWrapper,
	SwipeContainer,
} from './styles';

type CarouselImage = {
	url: string;
	alt: string;
};

type ProductDisplayProps = {
	carouselImages: CarouselImage[];
	averageRating: number;
	ratingsCount: number;
	headerTitle: string;
	handleImageClick: () => void;
	activeSection: string;
	scrollToReviews: () => void;
	getNonLocalisedTabState: (tabState: string) => any;
};

const dotsLimit = 5;
const mobileDotSize = 6;
const mobileDotMargin = 3;
const mobileTabSize = 24;
const mobileTabMargin = 3;

export const ProductDisplay = forwardRef<HTMLDivElement, ProductDisplayProps>(
	(
		{
			carouselImages,
			averageRating,
			ratingsCount,
			headerTitle,
			handleImageClick,
			activeSection,
			scrollToReviews,
			getNonLocalisedTabState,
		},
		ref: any,
	) => {
		const productDisplayRef = useRef<HTMLDivElement>(null);
		const [activeSlide, setActiveSlide] = useState(0);

		const onSlideChanged = useCallback(
			e => {
				setActiveSlide(e.index);
				applyPrimaryColorFromImage(
					carouselImages[e.index].url,
					productDisplayRef.current,
				);
			},
			[carouselImages],
		);

		const renderCarouselImages = useCallback(
			(item: CarouselImage, index: number) => (
				<div key={item.alt + index} className='carousel-image'>
					<GalleryImage item={item} height={68} width={96} />
				</div>
			),
			[],
		);

		const containerWidthOverride =
			(dotsLimit - 1) * (mobileDotSize + 2 * mobileDotMargin) +
			(mobileTabSize + 2 * mobileTabMargin);

		const moveToReviews = () => {
			trackEvent({
				eventName: SELECT_PAGE.RATING_WIDGET_CLICKED,
				'Tab State': getNonLocalisedTabState(activeSection),
			});
			if (ref?.current) ref.current.jumpToTab(1);
			setTimeout(() => {
				scrollToReviews();
			}, 500);
		};

		return (
			<ProductDisplayWrapper ref={productDisplayRef}>
				<ProductDescriptionWrapper>
					<SwipeContainer>
						<CarouselContainer onClick={handleImageClick}>
							<Swiper
								onSlideChanged={onSlideChanged}
								autoPlay
								allowLoopOnMobile
								loop
							>
								{carouselImages.map(renderCarouselImages)}
							</Swiper>
							<Conditional if={carouselImages?.length}>
								<PaginatorWrapper>
									<SwiperIndicator
										activeIndex={activeSlide}
										total={carouselImages.length}
										limit={dotsLimit}
										size={1.2}
										paginatorType='TimedPaginator'
										containerWidthOverride={
											containerWidthOverride
										}
										marginOverride={6}
										activeSlideTimer={3000}
										tabSize={2.4}
										dotSize={0.6}
									/>
								</PaginatorWrapper>
							</Conditional>
						</CarouselContainer>
					</SwipeContainer>
					<div>
						<h3>{headerTitle}</h3>
						<RatingsWrapper onClick={moveToReviews}>
							<span>{averageRating}</span>
							<StarSvg className='star-svg' />
							<span className='total-ratings'>
								({truncateNumber(ratingsCount)})
							</span>
						</RatingsWrapper>
					</div>
				</ProductDescriptionWrapper>
			</ProductDisplayWrapper>
		);
	},
);

ProductDisplay.displayName = 'ProductDisplay';
