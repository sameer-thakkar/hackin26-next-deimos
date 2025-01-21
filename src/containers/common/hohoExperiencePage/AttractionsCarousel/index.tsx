import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import { strings } from '@headout/aqua';

import { Gallery } from 'Containers/common/personaAffinity/entryBox/styles';

import Conditional from 'Components/common/conditional';
import { Swiper } from 'Components/common/customSwiper';
import type { SwiperRefActions } from 'Components/common/customSwiper/interface';
import RenderOneOf from 'Components/common/renderOneOf';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import { getDeviceType } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE, HOHO_ORDERED_ATTRACTIONS } from 'Constants/constants';

import AttractionCard from './attractionCard';
import {
	CarouselContainer,
	CarouselSection,
	HeadingContainer,
	SectionHeading,
	SwiperContainer,
} from './styles';
import type { TAttractionsCarousel, TAttractionsList } from './types';
import { extractAttractionsData } from './utils';

const CAROUSEL_DIR = {
	NEXT: 'Forward',
	PREV: 'Backward',
};

const sortAttractions = (
	attractions: TAttractionsList[],
	orderedList: string[],
) => {
	return attractions.sort((a, b) => {
		const indexA = orderedList.findIndex(item => a.name.includes(item));
		const indexB = orderedList.findIndex(item => b.name.includes(item));

		if (indexA === -1 && indexB === -1) return 0;
		if (indexA === -1) return 1;
		if (indexB === -1) return -1;

		return indexA - indexB;
	});
};

const AttractionsCarousel = (props: TAttractionsCarousel) => {
	const {
		routeSectionsData,
		index,
		showHoHoExperimentV2,
		tgid,
		imageDimensions,
	} = props;

	const galleryRef = useRef<HTMLDivElement>(null);
	const hasScrolled = useRef(false);

	const isDesktop =
		useSelector(state => getDeviceType(state)) === DEVICE_TYPE.DESKTOP;

	const attractionsList = sortAttractions(
		extractAttractionsData({ routeSectionsData }),
		HOHO_ORDERED_ATTRACTIONS[tgid] ?? [],
	);

	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const swiperRef = useRef<SwiperRefActions | null>(null);

	const handleCarouselNext = () => {
		swiperRef.current?.nextSlide();
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: CAROUSEL_DIR.NEXT,
			[ANALYTICS_PROPERTIES.SECTION]: 'Top attractions covered on route',
		});
	};

	const handleCarouselPrev = () => {
		swiperRef.current?.prevSlide();
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: CAROUSEL_DIR.PREV,
			[ANALYTICS_PROPERTIES.SECTION]: 'Top attractions covered on route',
		});
	};

	const topAttractions = attractionsList?.map((attraction, index) => (
		<AttractionCard
			{...attraction}
			imageDimensions={imageDimensions}
			index={index}
			isMobile={!isDesktop}
			key={attraction.name}
		/>
	));

	useEffect(() => {
		const handleScroll = () => {
			if (!hasScrolled.current) {
				trackEvent({
					eventName: 'Top Attractions Carousel Scrolled',
				});
				hasScrolled.current = true;
			}
		};

		if (galleryRef.current) {
			galleryRef.current.addEventListener('scroll', handleScroll);
		}

		return () => {
			if (galleryRef.current) {
				galleryRef.current.removeEventListener('scroll', handleScroll);
			}
		};
	}, []);

	return (
		<CarouselSection key={index}>
			<CarouselContainer>
				<HeadingContainer>
					<SectionHeading
						$showHoHoExperimentV2={showHoHoExperimentV2}
					>
						{strings.HOHO.TOP_ATTRACTIONS}
					</SectionHeading>
					<Conditional if={isDesktop && topAttractions.length > 5}>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={handleCarouselPrev}
							nextSlide={handleCarouselNext}
						/>
					</Conditional>
				</HeadingContainer>
				<SwiperContainer>
					<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
						<Swiper
							slidesToScrollBy={5}
							slidesToShow={5}
							swiperRef={swiperRef}
							onSlideChanged={onSlideChanged}
							slideWidth='variable'
						>
							{topAttractions}
						</Swiper>
						<Gallery $singleRow={true} ref={galleryRef}>
							{topAttractions}
						</Gallery>
					</RenderOneOf>
				</SwiperContainer>
			</CarouselContainer>
		</CarouselSection>
	);
};
export default AttractionsCarousel;
