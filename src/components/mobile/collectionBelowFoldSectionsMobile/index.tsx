import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';
import { SpaceBlock } from 'Components/common/spaceBlock';
import {
	collectionBelowFoldSectionsMobileStylesRecipe,
	feedSectionContainerStylesRecipe,
} from 'Components/mobile/collectionBelowFoldSectionsMobile/styles';
import type { TCollectionBelowFoldSectionsMobileProps } from 'Components/mobile/collectionBelowFoldSectionsMobile/types';

import { trackSectionViews } from 'Utils/analytics';
import {
	getAboutSectionPoiInfo,
	getBreadcrumbsForCollectionPage,
} from 'Utils/collectionsUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import {
	getBlogsByCollectionId,
	getCitiesMap,
	getCollectionById,
	getCurrentCity,
	getCurrentPage,
	getNearByCityCodes,
	getPoiInfo,
} from 'Utils/stateUtils';

import type { TPOIObj } from 'ReduxTypes/generics';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Components/common/blogsSection'
		),
);
const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);
const HorizontalCityCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: "HorizontalCityCardList" */ 'Components/mobile/horizontalCityCardList'
		),
);
const LongFormContent = dynamic(
	() =>
		import(
			/* webpackChunkName: "longFormContent" */ 'Components/common/longFormContent'
		),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "thingsToDoSection" */ 'Components/common/thingsToDoSection'
		),
);
const DownloadSection = dynamic(
	() => import('Components/common/downloadAppSection'),
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "TopAttractionSection" */ 'Components/mobile/topAttractionSection'
		),
);
const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "WhyHeadoutStrip" */ 'Components/mobile/whyHeadoutStrip'
		),
);
const AboutPoiSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "AboutPoiSection" */ 'Containers/common/aboutPoiSection'
		),
);
const CollectionHighlightSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "CollectionHighlightSection" */ 'Containers/common/lfcHighlightsSection'
		),
);
const WhyVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "WhyVisitSection" */ 'Containers/common/whyVisitSection'
		),
);
const FunFactsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "FunFactsSection" */ 'Containers/common/funFactsSection'
		),
);
const ProTipsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "ProTipsSection" */ 'Components/common/proTipsSection'
		),
);
const PlanYourVisitSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "PlanYourVisitSection" */ 'Containers/common/planYourVisitSection'
		),
);

const CollectionBelowFoldSectionsMobile = (
	props: TCollectionBelowFoldSectionsMobileProps,
) => {
	const { collectionId, lang, prismicLongFormContent, consumer } = props;
	const collectionsInfo = useSelector(state =>
		getCollectionById(state, collectionId),
	);
	const blogPosts = useSelector(state =>
		getBlogsByCollectionId({ state, collectionId }),
	);
	const poiInfo = useSelector(
		state => getPoiInfo(state, { collectionID: Number(collectionId) })?.[0],
	) as TPOIObj | undefined;
	const nearByCityCodes = useSelector(state => getNearByCityCodes(state));
	const pageType = useSelector(state => getCurrentPage(state));
	const citiesMap = useSelector(state => getCitiesMap(state));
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
	} = getAboutSectionPoiInfo(poiInfo!);

	const { name: poiName, content } = poiInfo ?? {};

	const { attractionAndMustSeeFeatures, topReasonsToVisits, visitingTips } =
		content?.data ?? {};

	const city = useSelector(state => getCurrentCity(state));
	const { displayName, cityCode: currentCityCode } = city;

	const { slices, lfcSuffixOverride, wrapInFAQSchema } =
		prismicLongFormContent || {};

	const { linkTexts, linkUrls } =
		consumer === 'entertainmentCollection'
			? getBreadcrumbsForCollectionPage({
					collection: collectionsInfo,
					city,
					lang,
			  })
			: { linkTexts: [], linkUrls: [] };

	const shouldShowBlogsSection =
		consumer === 'entertainmentCollection'
			? blogPosts.length >= 3
			: blogPosts.length >= 1;

	const aboutPoiStyles = collectionBelowFoldSectionsMobileStylesRecipe({
		type: 'aboutPoi',
		consumer,
	});
	const whyVisitStyles = collectionBelowFoldSectionsMobileStylesRecipe({
		type: 'whyVisit',
		consumer,
	});
	const highlightsStyles = collectionBelowFoldSectionsMobileStylesRecipe({
		type: 'highlights',
		consumer,
	});
	const blogSectionStyles = collectionBelowFoldSectionsMobileStylesRecipe({
		type: 'blogsSection',
		consumer,
	});
	const longFormContentStyles = collectionBelowFoldSectionsMobileStylesRecipe(
		{
			type: 'longFormContent',
			consumer,
		},
	);
	const thingsToDoSectionContainerStyles =
		collectionBelowFoldSectionsMobileStylesRecipe({
			consumer,
			type: 'thingsToDoSection',
		});
	const topAttractionSectionContainerStyles =
		collectionBelowFoldSectionsMobileStylesRecipe({
			consumer,
			type: 'topAttractionSection',
		});

	const feedSectionContainerStyles = feedSectionContainerStylesRecipe();
	const breadCrumbContainerStyles =
		collectionBelowFoldSectionsMobileStylesRecipe({
			consumer,
			type: 'breadCrumbContainer',
		});

	const trackSimilarThingsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.SIMILAR_THINGS_TO_DO,
			),
		[],
	);

	return (
		<>
			<Conditional if={visitingTips?.length >= 1}>
				<LazyComponent placeHolderHeight='394px'>
					<ProTipsSection tipsList={visitingTips} />
				</LazyComponent>
			</Conditional>

			<Conditional if={aboutPoiDescription}>
				<LazyComponent placeHolderHeight='616px'>
					<div className={aboutPoiStyles}>
						<AboutPoiSection
							description={aboutPoiDescription!}
							personaTags={personaAffinityTags}
							quickInfoPoints={quickInfo}
							poiName={poiName}
						/>
					</div>
				</LazyComponent>
			</Conditional>

			<Conditional if={funFacts?.length}>
				<LazyComponent placeHolderHeight='374px'>
					<FunFactsSection funFacts={funFacts} />
				</LazyComponent>
			</Conditional>

			<Conditional if={poiName && topReasonsToVisits?.length >= 2}>
				<LazyComponent placeHolderHeight='404px'>
					<div className={whyVisitStyles}>
						<WhyVisitSection
							poiName={poiName!}
							reasonsList={topReasonsToVisits}
						/>
					</div>
				</LazyComponent>
			</Conditional>

			<Conditional
				if={
					attractionAndMustSeeFeatures &&
					attractionAndMustSeeFeatures?.filter(
						(highlightObj: any) => !!highlightObj.imageUrl,
					)?.length >= 2
				}
			>
				<LazyComponent placeHolderHeight='404px'>
					<div className={highlightsStyles}>
						<CollectionHighlightSection
							highlights={attractionAndMustSeeFeatures}
						/>
					</div>
				</LazyComponent>
			</Conditional>

			<Conditional if={poiName && transportationOptions?.length}>
				<LazyComponent placeHolderHeight='274px'>
					<div className={aboutPoiStyles}>
						<FeedSectionHeader
							title={strings.PLAN_YOUR_VISIT}
							headingType={'h2'}
						/>
						<PlanYourVisitSection
							poiName={poiName!}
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
					</div>
				</LazyComponent>
			</Conditional>

			<Conditional
				if={shouldShowBlogsSection && isBlogSupportedLang(lang)}
			>
				<LazyComponent placeHolderHeight='180px'>
					<div className={blogSectionStyles}>
						<BlogsSection
							posts={blogPosts}
							pageType={pageType}
							collectionId={id}
						/>
					</div>
				</LazyComponent>
			</Conditional>

			<LazyComponent>
				<div className={topAttractionSectionContainerStyles}>
					<TopAttractionSection
						cityName={displayName}
						lang={lang}
						cityCode={currentCityCode}
						currentCollectionId={id}
						attractionsCountLimit={15}
						useSimilarCollections={
							consumer === 'entertainmentCollection'
						}
						onScrollIntoView={trackSimilarThingsView}
					/>
				</div>
			</LazyComponent>

			<LazyComponent>
				<div className={thingsToDoSectionContainerStyles}>
					<ThingsToDoSection
						cityDisplayName={displayName}
						cityCode={currentCityCode}
						lang={lang}
						isOnCollectionPage
						isMobile
						showStarredCategories
					/>
				</div>
			</LazyComponent>

			<Conditional if={slices && !poiInfo}>
				<div className={longFormContentStyles}>
					<LongFormContent
						slices={slices}
						lfcSuffixOverride={lfcSuffixOverride}
						entityDisplayName={collectionDisplayName}
						wrapInFAQSchema={wrapInFAQSchema}
					/>
				</div>
			</Conditional>

			<Conditional if={nearByCityCodes?.length}>
				<LazyComponent>
					<div className={feedSectionContainerStyles}>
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
					</div>
				</LazyComponent>
			</Conditional>
			<Conditional if={lang === 'en'}>
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarousel isMobile />
				</LazyComponent>
				<SpaceBlock space={3} />
			</Conditional>
			<Conditional if={consumer === 'entertainmentCollection'}>
				<div className={breadCrumbContainerStyles}>
					<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
				</div>
			</Conditional>
			<LazyComponent placeHolderHeight='490px'>
				<DownloadSection />
			</LazyComponent>
			<LazyComponent placeHolderHeight='400px'>
				<WhyHeadoutStrip />
			</LazyComponent>
		</>
	);
};

export default CollectionBelowFoldSectionsMobile;
