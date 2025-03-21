// @ts-nocheck
import React from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';

import { getAboutSectionPoiInfo } from 'Utils/collectionsUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import { getCurrentCity } from 'Utils/stateUtils';

import { BROADWAY_COLLECTION_ID, LTD_COLLECTION_ID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import type { TDayTripsCollectionPageProps } from '../../types';

const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const HorizontalCityCardList = dynamic(
	() => import('Components/mobile/horizontalCityCardList'),
);
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);
const ThingsToDoSection = dynamic(
	() => import('Components/common/thingsToDoSection'),
);
const DownloadSection = dynamic(() =>
	import('Components/mobile/downloadSection').then(e => e.DownloadSection),
);
const TopAttractionSection = dynamic(
	() => import('Components/mobile/topAttractionSection'),
);
const WhyHeadoutStrip = dynamic(
	() => import('Components/mobile/whyHeadoutStrip'),
);
const AboutPoiSection = dynamic(
	() => import('Containers/common/aboutPoiSection'),
);
const CollectionHighlightSection = dynamic(
	() => import('Containers/common/lfcHighlightsSection'),
);
const WhyVisitSection = dynamic(
	() => import('Containers/common/whyVisitSection'),
);
const FunFactsSection = dynamic(
	() => import('Containers/common/funFactsSection'),
);
const ProTipsSection = dynamic(
	() => import('Components/common/proTipsSection'),
);
const PlanYourVisitSection = dynamic(
	() => import('Containers/common/planYourVisitSection'),
);

/* Styled Components */

const ExploreSectionContainer = styled.div`
	margin: 0 1rem;
	display: flex;
	flex-direction: column;

	&.explore-collections {
		margin: 2rem 1rem 0 1rem;
	}

	&.about-poi {
		margin-block-start: 3rem;
		margin-block-end: 1rem;

		.feed-section-header-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			@media (min-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
	&.why-visit,
	&.highlights {
		margin-block-start: 1rem;
		margin-block-end: 0.875rem;
		margin-inline: 0;
	}

	.product-list-wrapper .product-grid-wrapper {
		padding: 0;
	}

	.core-section-header-container {
		padding: 0;
	}

	.mweb-container {
		.heading-text {
			margin-inline: 1rem !important;
		}

		.carousel-card {
			&:first-child {
				margin-inline-start: 1rem;
			}

			scroll-margin-left: 1rem;
		}
	}
`;

const FeedSectionContainer = styled.div`
	margin: 0 0 3rem;
	position: relative;

	.core-section-header {
		margin: 0 1rem 1.5rem;
	}

	> .view-all .nearby-cities-see-all {
		top: 0.25rem;
		right: 1rem;
	}

	.circular-categories-wrapper {
		padding: 0 1rem 0.625rem;
	}
`;

export const ThingsToDoSectionContainer = styled.div`
	margin: 0 1rem;
`;

const BelowFoldSectionsMobile = (props: TDayTripsCollectionPageProps) => {
	const {
		collectionsInfo,
		lang,
		prismicLongFormContent,
		blogPosts,
		pageType,
		nearByCityCodes,
		poiInfo,
		citiesMap,
	} = props;

	const {
		id,
		displayName: collectionDisplayName,
		personaAffinityTags,
	} = collectionsInfo;

	const {
		quickInfo,
		aboutPoiDescription,
		funFacts,
		transportationOptions,
		amenities,
		accessibility,
		itemRestrictions,
		clothingRestrictions,
		guestRestrictions,
		entrances,
		timingNotes,
		poiOpSchedules,
		location: poiLocation,
	} = getAboutSectionPoiInfo(poiInfo);

	const { name: poiName, content } = poiInfo ?? {};

	const { attractionAndMustSeeFeatures, topReasonsToVisits, visitingTips } =
		content?.data ?? {};

	const city = useSelector(state => getCurrentCity(state));
	const { displayName, cityCode: currentCityCode } = city;

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const shouldShowBlogsSection =
		id === BROADWAY_COLLECTION_ID || id === LTD_COLLECTION_ID
			? blogPosts.length >= 3
			: blogPosts.length >= 1;

	return (
		<>
			<Conditional if={visitingTips?.length >= 1}>
				<LazyComponent>
					<ProTipsSection
						className='pro-tips-section'
						tipsList={visitingTips}
					/>
				</LazyComponent>
			</Conditional>

			<Conditional if={aboutPoiDescription}>
				<LazyComponent>
					<ExploreSectionContainer className='about-poi'>
						<FeedSectionHeader
							title={
								poiName &&
								strings.formatString(
									strings.ABOUT_POI_NAME,
									poiName,
								)
							}
							headingType={'h2'}
						/>
						<AboutPoiSection
							description={aboutPoiDescription}
							personaTags={personaAffinityTags}
							quickInfoPoints={quickInfo}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional if={funFacts?.length}>
				<LazyComponent>
					<FunFactsSection funFacts={funFacts} />
				</LazyComponent>
			</Conditional>
			<Conditional if={topReasonsToVisits?.length >= 2}>
				<LazyComponent>
					<ExploreSectionContainer className='why-visit'>
						<WhyVisitSection
							poiName={poiName}
							reasonsList={topReasonsToVisits}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional
				if={
					attractionAndMustSeeFeatures &&
					attractionAndMustSeeFeatures?.filter(
						highlightObj => !!highlightObj.imageUrl,
					)?.length >= 2
				}
			>
				<LazyComponent>
					<ExploreSectionContainer className='highlights'>
						<CollectionHighlightSection
							highlights={attractionAndMustSeeFeatures}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional if={transportationOptions?.length}>
				<LazyComponent>
					<ExploreSectionContainer className='about-poi'>
						<FeedSectionHeader
							title={strings.PLAN_YOUR_VISIT}
							headingType={'h2'}
						/>
						<PlanYourVisitSection
							poiName={poiName}
							location={poiLocation}
							transportationOptions={transportationOptions}
							amenities={amenities}
							accessibility={accessibility}
							itemRestrictions={itemRestrictions}
							clothingRestrictions={clothingRestrictions}
							guestRestrictions={guestRestrictions}
							entrances={entrances}
							timingNotes={timingNotes}
							poiOpSchedules={poiOpSchedules}
						/>
					</ExploreSectionContainer>
				</LazyComponent>
			</Conditional>
			<Conditional
				if={shouldShowBlogsSection && isBlogSupportedLang(lang)}
			>
				<LazyComponent>
					<BlogsSection
						posts={blogPosts}
						pageType={pageType}
						collectionId={id}
					/>
				</LazyComponent>
			</Conditional>

			<LazyComponent>
				<TopAttractionSection
					cityName={displayName}
					lang={lang}
					cityCode={currentCityCode}
					currentCollectionId={id}
					attractionsCountLimit={15}
				/>
			</LazyComponent>

			<LazyComponent>
				<ThingsToDoSectionContainer>
					<ThingsToDoSection
						cityDisplayName={displayName}
						cityCode={currentCityCode}
						lang={lang}
						isOnCollectionPage
						isMobile
						showStarredCategories
					/>
				</ThingsToDoSectionContainer>
			</LazyComponent>
			<Conditional if={slices && !poiInfo}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={collectionDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
				/>
			</Conditional>
			<Conditional if={nearByCityCodes?.length}>
				<LazyComponent>
					<FeedSectionContainer>
						<FeedSectionHeader
							headingType='h2'
							title={strings.NEARBY_CITIES_TO_EXPLORE}
						/>
						<HorizontalCityCardList
							paramLang={lang}
							cityCodes={nearByCityCodes}
							citiesMap={citiesMap}
							isNearbyCities
							showViewAll
							showChevron
						/>
					</FeedSectionContainer>
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<DownloadSection />
			</LazyComponent>
			<LazyComponent>
				<WhyHeadoutStrip className='is-collections-page' />
			</LazyComponent>
		</>
	);
};

export default BelowFoldSectionsMobile;
