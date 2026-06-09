import { useCallback, useEffect } from 'react';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css, type CSSObject } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import TopAttractionCarousel from 'Components/mobile/topAttractionCarousel';

import { ChevronRight } from 'Assets/svg/productCard';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getAllPlacesToVisitURL } from 'Utils/categoryUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsByCityCodeV2,
	getCollectionCardIdsByPersonaId,
	getCollectionCardIdsBySubcategoryId,
	getSimilarCollectionCards,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchCollectionsByCityCode } from 'Thunks/collectionsList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CITY_PAGE_APIS_INITIAL_OFFSET,
	GLOBAL_CITY_CODE,
	SORT_TYPE,
	TOP_ATTRACTIONS_COUNT,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
export const TopAttractionSectionWrapper = styled.div<{
	$hasTransparentBackground: boolean;
	$overrideStyles?: TTopAttractionSectionOverrideStyles;
	$showRevampedCityPage?: boolean;
	$isCategoriesPage?: boolean;
}>`
	margin-top: 1.5rem;
	width: 100%;
	${({ $isCategoriesPage }) =>
		!$isCategoriesPage && `background: ${colors.GREY['F8']}`};
	${({ $hasTransparentBackground }) =>
		$hasTransparentBackground && 'background: transparent'};

	${({ $showRevampedCityPage }) => $showRevampedCityPage && 'margin-top: 0'};
	${({ $overrideStyles }) =>
		$overrideStyles?.topAttractionSectionWrapper &&
		css($overrideStyles.topAttractionSectionWrapper)};

	.view-all-link-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

export const FeedSectionHeader = styled.div<{
	$overrideStyles?: TTopAttractionSectionOverrideStyles;
}>`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 1rem 0.75rem 1rem;
	${({ $overrideStyles }) =>
		$overrideStyles?.feedSectionHeader &&
		css($overrideStyles.feedSectionHeader)};

	h2.heading-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.view-all-link-container {
		display: flex;
		font-size: 10px;
		justify-content: center;
		align-items: center;

		.view-all-link-text {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
			white-space: nowrap;
			margin-left: 1rem;
		}

		svg {
			margin-left: 0.25rem;
			width: 0.75rem;
			height: 0.75rem;
		}
	}
`;

export const SectionContainer = styled.div<{
	$overrideStyles?: TTopAttractionSectionOverrideStyles;
	$showRevampedCityPage?: boolean;
	$isCategoriesPage?: boolean;
}>`
	${({ $isCategoriesPage }) =>
		!$isCategoriesPage && `padding-top: 2rem; padding-bottom: 0.75rem`};
	display: flex;
	flex-direction: column;
	${({ $showRevampedCityPage }) =>
		$showRevampedCityPage && `padding-top: 0.25rem; padding-bottom: 1rem`}
	${({ $overrideStyles }) =>
		$overrideStyles?.sectionContainer &&
		css($overrideStyles.sectionContainer)};
`;

type TTopAttractionSectionOverrideStyles = {
	feedSectionHeader?: CSSObject;
	sectionContainer?: CSSObject;
	topAttractionSectionWrapper?: CSSObject;
};

type TopAttractionSectionProps = {
	cityName?: string;
	cityCode?: string;
	personaId?: number;
	lang?: string;
	isGlobalHomePage?: boolean;
	isCategoriesPage?: boolean;
	hasTransparentBackground?: boolean;
	showCityNameInHeading?: boolean;
	attractionsCountLimit?: number;
	showRevampedCityPage?: boolean;
	useSimilarCollections?: boolean;
	currentCollectionId?: string;
	showPrice?: boolean;
	onScrollIntoView?: (ref: any) => void;
	categoryId?: string;
	subCategoryId?: string;
	collectionIds?: string[];
	overrideStyles?: TTopAttractionSectionOverrideStyles;
};

const TopAttractionSection = ({
	cityCode,
	cityName,
	personaId,
	lang,
	isGlobalHomePage,
	isCategoriesPage,
	currentCollectionId,
	collectionIds,
	onScrollIntoView,
	hasTransparentBackground = false,
	showCityNameInHeading = true,
	attractionsCountLimit,
	showRevampedCityPage = false,
	useSimilarCollections = false,
	overrideStyles,
	showPrice,
}: TopAttractionSectionProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	useEffect(() => {
		if (!showRevampedCityPage || !cityCode) return;
		dispatch(
			fetchCollectionsByCityCode({
				limit: String(TOP_ATTRACTIONS_COUNT),
				offset: String(CITY_PAGE_APIS_INITIAL_OFFSET),
				cityCode,
			}),
		);
	}, [cityCode, dispatch, lang, showRevampedCityPage]);

	const isCityBasedEntity = !(
		!cityCode ||
		(cityCode && cityCode === GLOBAL_CITY_CODE)
	);
	const updatedCollectionIds = collectionIds?.length
		? collectionIds?.filter(
				collectionId => collectionId !== currentCollectionId,
		  )
		: [];
	const getPageHeading = () => {
		switch (true) {
			case !cityCode || isGlobalHomePage:
				return intl.t('TOP_ATTRACTION.GLOBAL');
			case showRevampedCityPage:
				return intl.t('CITY_PAGE_TOP_ATTR');
			case useSimilarCollections:
				return intl.formatMessage(
					'TOP_ATTRACTION.SIMILAR_COLLECTION',
					cityName ?? '',
				);
			case showCityNameInHeading:
				return intl.formatMessage(
					'TOP_ATTRACTION.CITY',
					cityName ?? '',
				);
			default:
				return intl.t('TOP_ATTRACTION.NO_CITY');
		}
	};
	const pageHeading = getPageHeading();
	const sectionIdentifier = createSanitisedIdentifer(pageHeading);

	const handleSeeAllClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: pageHeading,
		});
	}, [pageHeading]);

	return (
		<Conditional if={!collectionIds || updatedCollectionIds?.length > 0}>
			<TopAttractionSectionWrapper
				id='top-attraction-section-wrapper'
				$isCategoriesPage={isCategoriesPage}
				$hasTransparentBackground={
					hasTransparentBackground || showRevampedCityPage
				}
				$overrideStyles={overrideStyles}
				$showRevampedCityPage={showRevampedCityPage}
			>
				<SectionContainer
					$isCategoriesPage={isCategoriesPage}
					$overrideStyles={overrideStyles}
					$showRevampedCityPage={showRevampedCityPage}
				>
					<TrackScrollIntoView callback={onScrollIntoView}>
						<FeedSectionHeader
							className='core-section-header-container'
							$overrideStyles={overrideStyles}
						>
							<Text as='h2' textStyle={'heading.regular'}>
								{pageHeading}
							</Text>
							<Conditional
								if={
									!showRevampedCityPage &&
									(isCityBasedEntity || isGlobalHomePage) &&
									!useSimilarCollections
								}
							>
								<Link
									prefetch={false}
									href={
										isGlobalHomePage
											? `${
													lang && lang !== 'en'
														? `/${lang}`
														: ''
											  }/collections/`
											: getAllPlacesToVisitURL({
													lang,
													cityCode,
											  })
									}
									passHref
									className='view-all-link'
									rel='noopener noreferrer'
									onClick={handleSeeAllClick}
								>
									<div className='view-all-link-container'>
										<LSpan className='view-all-link-text'>
											{intl.t('CMN_SEE_ALL')}
										</LSpan>
										<ChevronRight />
									</div>
								</Link>
							</Conditional>
						</FeedSectionHeader>
					</TrackScrollIntoView>
					<TopAttractionCarousel
						cityCode={cityCode || GLOBAL_CITY_CODE}
						personaId={personaId}
						isCategoriesPage={isCategoriesPage}
						currentCollectionId={currentCollectionId}
						showAllCards={isGlobalHomePage}
						attractionsCountLimit={
							showRevampedCityPage
								? TOP_ATTRACTIONS_COUNT
								: attractionsCountLimit
						}
						parentIdentifier={sectionIdentifier}
						showNewCollectionCard={showRevampedCityPage}
						useSimilarCollections={useSimilarCollections}
						showPrice={showPrice}
					/>
				</SectionContainer>
			</TopAttractionSectionWrapper>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: TopAttractionSectionProps) => {
	const {
		categoryId,
		subCategoryId,
		cityCode,
		personaId,
		showRevampedCityPage,
		useSimilarCollections,
		currentCollectionId,
	} = ownProps;
	let collectionIds;

	if (subCategoryId) {
		collectionIds = getCollectionCardIdsBySubcategoryId(
			state,
			subCategoryId,
		);
	} else if (categoryId) {
		collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
	} else if (personaId) {
		collectionIds = getCollectionCardIdsByPersonaId(
			state,
			cityCode ?? '',
			personaId,
		);
	} else if (useSimilarCollections && currentCollectionId) {
		collectionIds = getSimilarCollectionCards(
			state,
			Number(currentCollectionId),
		);
	} else {
		collectionIds = showRevampedCityPage
			? getCollectionCardIdsByCityCodeV2(
					state,
					cityCode ?? '',
					SORT_TYPE.POPULARITY,
			  )
			: getCollectionCardIdsByCityCode(state, cityCode ?? '');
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
