// @ts-nocheck
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';
import RenderOneOf from 'Components/common/renderOneOf';

import { getAboutSectionPoiInfo } from 'Utils/collectionsUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import { getCurrentCity } from 'Utils/stateUtils';

import { BROADWAY_COLLECTION_ID, LTD_COLLECTION_ID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import type { TDayTripsCollectionPageProps } from '../../types';

const BlogsSection = dynamic(() => import('Components/common/blogsSection'));
const LongFormContent = dynamic(
	() => import('Components/common/longFormContent'),
);

const ThingsToDoSection = dynamic(
	() => import('Components/common/thingsToDoSection'),
);
const NearByCitiesCarousel = dynamic(
	() => import('Components/desktop/nearByCitiesCarousel'),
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

const DownloadAppSection = dynamic(
	() => import('Components/desktop/downloadAppSection'),
);
const TopAttractionSection = dynamic(
	() => import('Components/desktop/topAttractionSection'),
);

/* Styled Components */
const SpaceBlock = styled.div<{ size: number }>`
	width: 100%;
	height: ${({ size }) => size || 1.6}rem;
`;

const SectionContainer = styled.div<{ $marginTop: number }>`
	max-width: 75rem;
	min-width: 62.5rem;
	display: flex;
	margin: 0 auto;
	margin-top: ${({ $marginTop }) => `${$marginTop}rem`};
	flex-direction: column;
	width: 100%;

	&.headout-picks {
		margin: 4.5rem auto 3.75rem;
	}

	&.section-top-spacer {
		margin: 1rem auto 0;
	}

	&.pinned-cards {
		margin: 3rem auto 0 auto;
	}

	&.product-cards {
		margin: 6rem auto 0 auto;
		gap: 2.875rem;
	}

	&.carousel-sections {
		margin: 0 auto 3rem auto;
	}
	&.about-poi,
	&.why-visit,
	&.highlights {
		margin-block: 2.25rem;
	}

	&.blogs-section {
		margin: 0 auto -4.5rem;
	}

	&.nearby-cities-section {
		margin: 4.5rem auto 0;

		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}
	}
`;

const BelowFoldSectionsDesktop = (props: TDayTripsCollectionPageProps) => {
	const {
		collectionsInfo,
		lang,
		location,
		prismicLongFormContent,
		paginationParams,
		productListInfo,
		helmetFunctions,
		onMountDispatch,
		cookies,
		isFetching,
		blogPosts,
		pageType,
		nearByCityCodes,
		onOverrideLazyload,
		poiInfo,
		query,
	} = props;

	const {
		id,
		displayName: collectionDisplayName,
		collectionSectionProductMap,
		cityCode,
		subtext,
		heroImageUrl,
		ratingsInfo,
		videos,
		personaAffinityTags,
		useOldDesign,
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
					<ProTipsSection tipsList={visitingTips} />
				</LazyComponent>
			</Conditional>

			<Conditional if={!!aboutPoiDescription}>
				<LazyComponent>
					<SectionContainer className='about-poi'>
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
					</SectionContainer>
				</LazyComponent>
			</Conditional>

			<Conditional if={funFacts?.length}>
				<LazyComponent>
					<FunFactsSection poiName={poiName} funFacts={funFacts} />
				</LazyComponent>
			</Conditional>

			<Conditional if={topReasonsToVisits?.length >= 2}>
				<LazyComponent>
					<SectionContainer className='why-visit'>
						<WhyVisitSection
							poiName={poiName}
							reasonsList={topReasonsToVisits}
						/>
					</SectionContainer>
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
					<SectionContainer className='highlights'>
						<CollectionHighlightSection
							highlights={attractionAndMustSeeFeatures}
						/>
					</SectionContainer>
				</LazyComponent>
			</Conditional>

			<Conditional
				if={transportationOptions && transportationOptions?.length}
			>
				<LazyComponent>
					<SectionContainer className='about-poi'>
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
					</SectionContainer>
				</LazyComponent>
			</Conditional>

			<Conditional
				if={shouldShowBlogsSection && isBlogSupportedLang(lang)}
			>
				<LazyComponent>
					<SectionContainer className='blogs-section'>
						<BlogsSection
							posts={blogPosts}
							pageType={pageType}
							collectionId={id}
						/>
					</SectionContainer>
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
				<ThingsToDoSection
					cityDisplayName={displayName}
					cityCode={currentCityCode}
					lang={lang}
					showStarredCategories
				/>
			</LazyComponent>

			<Conditional if={slices && !poiInfo}>
				<LongFormContent
					slices={slices}
					lfcSuffixOverride={lfcSuffixOverride}
					entityDisplayName={collectionDisplayName}
					wrapInFAQSchema={wrapInFAQSchema}
					shouldOpenFirstAccordionPanel
				/>
			</Conditional>

			<Conditional if={nearByCityCodes?.length}>
				<LazyComponent>
					<SectionContainer className='nearby-cities-section'>
						<NearByCitiesCarousel />
					</SectionContainer>
				</LazyComponent>
			</Conditional>
			<LazyComponent>
				<DownloadAppSection isMid={true} />
			</LazyComponent>
		</>
	);
};

export default BelowFoldSectionsDesktop;
