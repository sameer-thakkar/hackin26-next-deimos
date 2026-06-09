import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import {
	StyledCitySubCategorySections,
	StyledMobileSubCategorySectionCarousel,
	StyledSkeletonCollectionStackCard,
	StyledSubCategorySection,
	StyledSubCategorySectionSeeAllButton,
} from 'Containers/common/cityCategoryPage/citySubCategorySections/styles';
import type {
	TCitySubCategorySectionsProps,
	TSubCategorySectionProps,
} from 'Containers/common/cityCategoryPage/interface';

import CollectionStackCard from 'Components/common/collectionStackCard';
import Conditional from 'Components/common/conditional';
import type { CarouselRefActions } from 'Components/common/lateralCarousel';
import LazyComponent from 'Components/common/lazyComponent';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import RenderOneOf from 'Components/common/renderOneOf';

import { ChevronRightSvg } from 'Assets/svg/collections';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCollectionCardById,
	getCollectionCardIdsBySubcategoryId,
	getSubCategoryFiltersDataByCategoryId,
	isBot,
} from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchCollections } from 'Thunks/collections';
import type { TCollection } from 'ReduxTypes/collection';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	DEFAULT_LANG,
	TICKET_CATEGORY_PAGE_SUBCATEGORIES_SECTION_INITIAL_FETCH_COUNT,
} from 'Constants/constants';

const LateralCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LateralCarousel' */ 'Components/common/lateralCarousel'
		),
);
const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: 'NavigationButtons' */ 'Components/desktop/navigationButtons'
		),
);

const MIN_CAROUSEL_LENGTH = 4;

const CitySubCategorySections = ({
	categoryId,
	cityCode,
	lang,
}: TCitySubCategorySectionsProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const isUser = useAppSelector(state => !isBot(state));
	const subCategoriesSectionsData = useAppSelector(state =>
		getSubCategoryFiltersDataByCategoryId(state, Number(categoryId), true),
	);

	const initialSectionRenderCount = isUser
		? TICKET_CATEGORY_PAGE_SUBCATEGORIES_SECTION_INITIAL_FETCH_COUNT
		: subCategoriesSectionsData.length;

	return (
		<StyledCitySubCategorySections>
			{subCategoriesSectionsData.map(
				({ id, name, displayName, urlSlugs }, index) => (
					<RenderOneOf
						key={id}
						positionalConditions={[
							index + 1 > initialSectionRenderCount,
							index + 1 < initialSectionRenderCount,
						]}
					>
						<LazyComponent id={`subCategory-${id}`}>
							<SubCategorySection
								name={name}
								displayName={displayName}
								urlSlugs={urlSlugs}
								id={id.toString()}
								isDesktop={isDesktop}
								cityCode={cityCode}
								lang={lang}
							/>
						</LazyComponent>
						<div id={`subCategory-${id}`}>
							<SubCategorySection
								displayName={displayName}
								name={name}
								urlSlugs={urlSlugs}
								id={id.toString()}
								isDesktop={isDesktop}
								cityCode={cityCode}
								lang={lang}
							/>
						</div>
					</RenderOneOf>
				),
			)}
		</StyledCitySubCategorySections>
	);
};

const SubCategorySection = ({
	name,
	displayName,
	id,
	urlSlugs,
	isDesktop,
	cityCode,
	lang,
}: TSubCategorySectionProps) => {
	const intl = useIntlAdapter();
	const [isSafari] = useState(
		PlatformUtils.isSafari(
			typeof window !== 'undefined' ? navigator?.userAgent : '',
		),
	);
	const sectionRef = useRef<HTMLDivElement>(null);
	const carouselRef = useRef<CarouselRefActions>(null);
	const dispatch = useAppDispatch();
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const isOnScreen = useOnScreen({
		ref: sectionRef,
		options: {
			threshold: 0,
		},
		disconnectAfterOneIntersection: true,
	});
	const href = urlSlugs?.[getApiString(lang) || getApiString(DEFAULT_LANG)];

	const collectionsData = useAppSelector(state => {
		const ids = getCollectionCardIdsBySubcategoryId(state, id) ?? [];

		return ids.map((collectionId: number) =>
			getCollectionCardById(state, collectionId),
		);
	});

	const isFetching = !collectionsData?.length;

	const carouselSettings = {
		elementsToSlide: 4,
		elementsToShow: 4,
		hidePrevNextArrows: true,
		onSlideChanged,
	};

	useEffect(() => {
		if (isOnScreen && isFetching) {
			dispatch(
				fetchCollections({
					cityCode,
					lang,
					subCategoryId: id,
				}),
			);
		}
	}, [isOnScreen]);

	const additionalDataEventsPayload = {
		[ANALYTICS_PROPERTIES.SECTION]: name,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: id,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: name,
	};

	const collectionCards = collectionsData.map(
		(collectionItem: TCollection, index: number) => (
			<CollectionStackCard
				key={collectionItem.id}
				collection={collectionItem}
				rank={index + 1}
				additionalDataEventProperties={additionalDataEventsPayload}
			/>
		),
	);

	const handleCarouselNext = () => {
		carouselRef.current?.nextSlide();
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: 'Right',
			[ANALYTICS_PROPERTIES.SECTION]: name,
		});
	};

	const handleCarouselPrev = () => {
		carouselRef.current?.prevSlide();
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]: 'Left',
			[ANALYTICS_PROPERTIES.SECTION]: name,
		});
	};

	const handleSeeAllClick = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE.CATEGORY_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'See All',
			[ANALYTICS_PROPERTIES.SECTION]: name,
		});
	};

	return (
		<StyledSubCategorySection ref={sectionRef}>
			<div className='heading-wrapper'>
				<LH2 className='heading-text'>{displayName}</LH2>
				<Conditional if={!isFetching}>
					<div className='section-action-container'>
						<Link
							prefetch={false}
							href={href}
							passHref
							legacyBehavior
						>
							<StyledSubCategorySectionSeeAllButton
								$isSafari={isSafari}
								onClick={handleSeeAllClick}
							>
								<LP className='text'>
									{intl.t('CMN_SEE_ALL')}
								</LP>
								<Conditional if={!isDesktop}>
									<ChevronRightSvg className='icon' />
								</Conditional>
							</StyledSubCategorySectionSeeAllButton>
						</Link>
						<Conditional
							if={
								collectionCards.length > MIN_CAROUSEL_LENGTH &&
								isDesktop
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
				</Conditional>
			</div>
			<RenderOneOf positionalConditions={[isFetching, !isFetching]}>
				<SkeletonSubCategorySection isDesktop={isDesktop} />
				<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
					<LateralCarousel
						carouselRef={carouselRef}
						innerWrapperClassName='sub-category-collections-carousel'
						{...carouselSettings}
					>
						{collectionCards}
					</LateralCarousel>
					<StyledMobileSubCategorySectionCarousel>
						{collectionCards}
					</StyledMobileSubCategorySectionCarousel>
				</RenderOneOf>
			</RenderOneOf>
		</StyledSubCategorySection>
	);
};

const SkeletonSubCategorySection = ({ isDesktop }: { isDesktop: boolean }) => {
	const skeletonCollectionCards = new Array(4).fill(0).map((_, index) => (
		<StyledSkeletonCollectionStackCard key={`skeleton-stack-${index}`}>
			<div className='stack'>
				<div className='stack-card-1'></div>
				<div className='stack-card-2'></div>
			</div>
			<div className='main-card'>
				<div className='skeleton-div heading-skeleton'></div>
				<div className='skeleton-div description-skeleton'></div>
				<Conditional if={!isDesktop}>
					<div className='skeleton-div long-description-skeleton'></div>
				</Conditional>
				<div className='skeleton-div pricing-skeleton'></div>
				<div className='skeleton-div pricing-subtext-skeleton'></div>
			</div>
		</StyledSkeletonCollectionStackCard>
	));

	return <div className='skeleton-row'>{skeletonCollectionCards}</div>;
};

export default CitySubCategorySections;
