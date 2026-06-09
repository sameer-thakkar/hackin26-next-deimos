import { useCallback, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import { SectionHeaderRightContainer } from 'Containers/desktop/citiesFeedPage';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import NavigationButtons from 'Components/desktop/navigationButtons';
import TopAttractionCarousel from 'Components/desktop/topAttractionCarousel';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import { getAllPlacesToVisitURL } from 'Utils/categoryUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsByPersonaId,
	getSimilarCollectionCards,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
export const TopAttractionSectionWrapper = styled.div<{
	$hasTransparentBackground: boolean;
}>`
	width: 100%;
	background: ${({ $hasTransparentBackground }) =>
		$hasTransparentBackground ? 'transparent' : `${colors.GREY['F8']}`};

	.view-all-link-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
	}
`;

export const TopAttractionSectionContainer = styled.div`
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 0 auto;
	padding: 2.625rem 0 1.25rem;
	display: flex;
	flex-direction: column;
	width: 100%;
`;

type TopAttractionSectionProps = {
	cityName?: string;
	cityCode?: string;
	personaId?: number;
	lang?: string;
	isGlobalHomePage?: boolean;
	collectionIds?: any;
	currentCollectionId?: any;
	hasTransparentBackground?: boolean;
	showCityNameInHeading?: boolean;
	attractionsCountLimit?: number;
	useSimilarCollections?: boolean;
	ariaListLabel?: string;
	showPrice?: boolean;
	onScrollIntoView?: (ref: any) => void;
};

const TopAttractionSection = ({
	cityCode,
	cityName,
	personaId,
	lang,
	isGlobalHomePage,
	collectionIds,
	currentCollectionId,
	hasTransparentBackground = false,
	showCityNameInHeading = true,
	attractionsCountLimit,
	useSimilarCollections = false,
	ariaListLabel,
	showPrice,
	onScrollIntoView,
}: TopAttractionSectionProps) => {
	const intl = useIntlAdapter();
	const attractionsCarouselRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const updatedCollectionIds = (collectionIds || []).filter(
		(collectionId: any) => collectionId !== currentCollectionId,
	);
	const getPageHeading = () => {
		switch (true) {
			case isGlobalHomePage || !cityCode:
				return intl.t('TOP_ATTRACTION.GLOBAL');
			case useSimilarCollections:
				return intl.formatMessage(
					'TOP_ATTRACTION.SIMILAR_COLLECTION',
					// @ts-ignore-next-line. To be fixed by the code owner
					cityName,
				);
			case showCityNameInHeading:
				return intl.formatMessage(
					'TOP_ATTRACTION.CITY',
					// @ts-ignore-next-line. To be fixed by the code owner
					cityName,
				);
			default:
				return intl.t('TOP_ATTRACTION.NO_CITY');
		}
	};
	const pageHeading = getPageHeading();

	const sectionIdentifier = createSanitisedIdentifer(pageHeading);

	const handlePrev = () => {
		attractionsCarouselRef.current?.prevSlide();
		trackSwiperArrowClick('backward');
	};

	const handleNext = () => {
		attractionsCarouselRef.current?.nextSlide();
		trackSwiperArrowClick('forward');
	};

	const trackSwiperArrowClick = (direction: 'forward' | 'backward') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]:
				capitalizeOnlyFirstLetter(direction),
			[ANALYTICS_PROPERTIES.SECTION]: pageHeading,
		});
	};

	const handleSeeAllClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: pageHeading,
		});
	}, [pageHeading]);

	return (
		<Conditional if={updatedCollectionIds.length > 0}>
			<TopAttractionSectionWrapper
				className='top-attracions-section-wrapper'
				$hasTransparentBackground={hasTransparentBackground}
			>
				<TopAttractionSectionContainer className='top-attracions-section-container'>
					<FeedSectionHeader
						title={pageHeading}
						headingType={'h2'}
						newDesignSystem
						onScrollIntoView={onScrollIntoView}
					>
						<Conditional
							if={(updatedCollectionIds || []).length > 6}
						>
							<SectionHeaderRightContainer>
								<Conditional if={!useSimilarCollections}>
									<ViewAllLink
										to={
											isGlobalHomePage
												? `${
														lang && lang !== 'en'
															? `/${lang}`
															: ''
												  }/collections/`
												: getAllPlacesToVisitURL({
														cityCode,
														lang,
												  })
										}
										text={intl.t('CMN_SEE_ALL')}
										onClick={handleSeeAllClick}
									/>
								</Conditional>
								<NavigationButtons
									showLeftArrow={showLeftArrow}
									showRightArrow={showRightArrow}
									prevSlide={handlePrev}
									nextSlide={handleNext}
								/>
							</SectionHeaderRightContainer>
						</Conditional>
					</FeedSectionHeader>
					<TopAttractionCarousel
						lang={lang}
						cityCode={cityCode}
						personaId={personaId}
						currentCollectionId={currentCollectionId}
						showAllCards={isGlobalHomePage}
						onSlideChanged={onSlideChanged}
						attractionsCarouselRef={attractionsCarouselRef}
						attractionsCountLimit={attractionsCountLimit}
						parentIdentifier={sectionIdentifier}
						useSimilarCollections={useSimilarCollections}
						pageHeading={pageHeading}
						ariaListLabel={ariaListLabel}
						showPrice={showPrice}
					/>
				</TopAttractionSectionContainer>
			</TopAttractionSectionWrapper>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: TopAttractionSectionProps) => {
	const { useSimilarCollections, currentCollectionId, cityCode, personaId } =
		ownProps;
	let collectionIds;

	if (personaId && cityCode) {
		collectionIds = getCollectionCardIdsByPersonaId(
			state,
			cityCode,
			personaId,
		);
	} else if (useSimilarCollections && currentCollectionId) {
		collectionIds = getSimilarCollectionCards(state, currentCollectionId);
	} else {
		collectionIds = getCollectionCardIdsByCityCode(state, cityCode);
	}

	return { collectionIds };
};

const ConnectedTopAttractionSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<TopAttractionSection
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

export default ConnectedTopAttractionSection;
