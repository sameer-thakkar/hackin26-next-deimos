import { useEffect, useRef, useState } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import CollectionSliderCard from 'Components/common/collectionSliderCard';
import Conditional from 'Components/common/conditional';
import type { CarouselRefActions } from 'Components/common/lateralCarousel';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import type { TPopularCollectionsCarouselProps } from 'Components/common/popularCollectionsSection/interface';
import {
	PopularCollectionsCarouselWrapper,
	PopularCollectionsMobileCarousel,
} from 'Components/common/popularCollectionsSection/styles';
import RenderOneOf from 'Components/common/renderOneOf';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { smoothScrollToWithLinearEasing } from 'Utils/scrollUtils';
import {
	getCollectionCardById,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';

import type { TCollection } from 'ReduxTypes/collection';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CATEGORY_SUBCATEGORY_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: NavigationButtons */ 'Components/desktop/navigationButtons'
		),
);
const LateralCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: LateralCarousel */ 'Components/common/lateralCarousel'
		),
);

const MIN_CAROUSEL_LENGTH = 3;
const CAROUSEL_GAP_DESK = 24;

const PopularCollectionsSection = ({
	categoryId,
	subcategoryId,
	cityCode,
	collectionsIds,
}: TPopularCollectionsCarouselProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const carouselRef = useRef<CarouselRefActions>(null);
	const carouselWrapperRef = useRef<HTMLDivElement>(null);
	const arrowButtonListRef = useRef<HTMLElement | null>(null);
	const [expandedCardId, setExpandedCardId] = useState<number | null>(null);
	const [visibleIndices, setVisibleIndices] = useState<Set<number>>(
		new Set([]),
	);
	const [initialCarouselScroll, setInitialCarouselScroll] = useState(0);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	useEffect(() => {
		if (carouselWrapperRef?.current) {
			arrowButtonListRef.current =
				carouselWrapperRef.current?.querySelector('.arrow-button-list');
		}
	}, [carouselWrapperRef]);

	const getTopCollectionsId = (state: RootStateOrAny) => {
		if (collectionsIds) {
			return collectionsIds;
		} else if (subcategoryId) {
			return getCollectionCardIdsBySubcategoryId(state, subcategoryId);
		} else if (categoryId) {
			return getCollectionCardIdsByCategoryId(state, categoryId);
		} else if (cityCode) {
			return getCollectionCardIdsByCityCode(state, cityCode);
		} else {
			return [];
		}
	};

	const topCollections = useSelector(state => {
		const ids = getTopCollectionsId(state);
		return ids.map((collectionId: number) =>
			getCollectionCardById(state, collectionId),
		);
	});

	const carouselSettings = {
		elementsToSlide: 3,
		elementsToShow: 3,
		hidePrevNextArrows: true,
		onSlideChanged,
	};

	const handleMouseEnter = (collection: TCollection) => {
		const { id } = collection;
		requestAnimationFrame(() => {
			setExpandedCardId(id);
		});
	};

	const handleMouseLeave = () => {
		requestAnimationFrame(() => {
			const carouselRef =
				arrowButtonListRef?.current ||
				carouselWrapperRef.current?.querySelector('.arrow-button-list');

			smoothScrollToWithLinearEasing(
				carouselRef!,
				initialCarouselScroll,
				230,
			);

			setTimeout(() => {
				setExpandedCardId(null);
			}, 230);
		});
	};

	const debouncedHandleMouseLeave = debounce(handleMouseLeave, 100);

	const additionalDataEventProperties = {
		[ANALYTICS_PROPERTIES.SECTION]:
			CATEGORY_SUBCATEGORY_PAGE.POPULAR_THINGS_TO_DO,
	};

	const topCollectionsCarouselItems = topCollections.map(
		(collectionItem: TCollection, index: number) => (
			<CollectionSliderCard
				key={collectionItem.id}
				collection={collectionItem}
				rank={index + 1}
				useAdaptiveExpand={isDesktop}
				isLateralCarousel
				onMouseEnter={handleMouseEnter}
				isExpanded={expandedCardId === collectionItem.id}
				visibleIndices={visibleIndices}
				setVisibleIndices={setVisibleIndices}
				expandedCardId={expandedCardId}
				setInitialCarouselScroll={setInitialCarouselScroll}
				carouselGap={CAROUSEL_GAP_DESK}
				additionalDataEventProperties={additionalDataEventProperties}
				showPoiInfo={!subcategoryId}
				animateLastCard={topCollections.length === MIN_CAROUSEL_LENGTH}
			/>
		),
	);

	const handleCarouselNext = () => {
		carouselRef.current?.nextSlide();
		trackCarouselMovement('Right');
	};

	const handleCarouselPrev = () => {
		carouselRef.current?.prevSlide();
		trackCarouselMovement('Left');
	};

	const trackCarouselMovement = (direction: 'Left' | 'Right') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: direction,
			[ANALYTICS_PROPERTIES.SECTION]:
				CATEGORY_SUBCATEGORY_PAGE.POPULAR_THINGS_TO_DO,
		});
	};

	return (
		<PopularCollectionsCarouselWrapper>
			<div className='heading-wrapper'>
				<LH2 className='heading-text'>
					{strings.POPULAR_THINGS_TO_DO}
				</LH2>
				<Conditional
					if={
						topCollections.length > MIN_CAROUSEL_LENGTH && isDesktop
					}
				>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={handleCarouselPrev}
						nextSlide={handleCarouselNext}
					/>
				</Conditional>
			</div>
			<RenderOneOf
				positionalConditions={[
					isDesktop && topCollections?.length >= MIN_CAROUSEL_LENGTH,
					isDesktop && topCollections?.length < MIN_CAROUSEL_LENGTH,
					!isDesktop,
				]}
			>
				<div
					ref={carouselWrapperRef}
					onMouseLeave={debouncedHandleMouseLeave}
				>
					<LateralCarousel
						carouselRef={carouselRef}
						innerWrapperClassName='top-collections-carousel-wrapper'
						className='carousel-wrapper'
						{...carouselSettings}
					>
						{topCollectionsCarouselItems}
					</LateralCarousel>
				</div>
				<div
					className='top-collections-no-carousel-wrapper'
					onMouseLeave={() => setExpandedCardId(null)}
				>
					{topCollections.map(
						(collectionItem: any, index: number) => (
							<CollectionSliderCard
								collection={collectionItem}
								key={collectionItem.id}
								rank={index + 1}
								isExpanded={
									expandedCardId === collectionItem.id
								}
								expandedCardId={expandedCardId}
								isTwoCardVariant
								onMouseEnter={handleMouseEnter}
								additionalDataEventProperties={
									additionalDataEventProperties
								}
							/>
						),
					)}
				</div>
				<PopularCollectionsMobileCarousel>
					{topCollectionsCarouselItems}
				</PopularCollectionsMobileCarousel>
			</RenderOneOf>
		</PopularCollectionsCarouselWrapper>
	);
};

export default PopularCollectionsSection;
