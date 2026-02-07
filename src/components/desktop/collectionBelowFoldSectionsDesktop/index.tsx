import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import LazyComponent from 'Components/common/lazyComponent';
import { SpaceBlock } from 'Components/common/spaceBlock';
import {
	collectionBelowFoldSectionsDesktopStylesRecipe,
	spaceBlockStylesRecipe,
	thingsToDoSectionRootOverrideStyles,
} from 'Components/desktop/collectionBelowFoldSectionsDesktop/styles';
import type { TCollectionBelowFoldSectionsDesktopProps } from 'Components/desktop/collectionBelowFoldSectionsDesktop/types';

import {
	getAboutSectionPoiInfo,
	getBreadcrumbsForCollectionPage,
} from 'Utils/collectionsUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import {
	getBlogsByCollectionId,
	getCollectionById,
	getCurrentCity,
	getCurrentPage,
	getNearByCityCodes,
	getPoiInfo,
} from 'Utils/stateUtils';

import type { TPOIObj } from 'ReduxTypes/generics';

import { strings } from 'Constants/strings';

const BreadCrumb = dynamic(
	() =>
		import(
			/* webpackChunkName: "BreadCrumb" */ 'Components/common/breadCrumb'
		),
);
const HowHOWorksCarousel = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarousel" */ 'Components/common/HowHOWorksCarousel'
	).then(mod => mod.HowHOWorksCarousel),
);
const BlogsSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "blogsSection" */ 'Components/common/blogsSection'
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
const NearByCitiesCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "nearByCitiesCarousel" */ 'Components/desktop/nearByCitiesCarousel'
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

const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "downloadAppSection" */ 'Components/common/downloadAppSection'
		),
);
const TopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "TopAttractionSection" */ 'Components/desktop/topAttractionSection'
		),
);

const CollectionBelowFoldSectionsDesktop = (
	props: TCollectionBelowFoldSectionsDesktopProps,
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
			: blogPosts.length >= 1 && isBlogSupportedLang(lang);

	const aboutPoiStyles = collectionBelowFoldSectionsDesktopStylesRecipe({
		type: 'aboutPoi',
		consumer,
	});
	const whyVisitStyles = collectionBelowFoldSectionsDesktopStylesRecipe({
		type: 'whyVisit',
		consumer,
	});
	const highlightsStyles = collectionBelowFoldSectionsDesktopStylesRecipe({
		type: 'highlights',
		consumer,
	});
	const nearbyCitiesSectionStyles =
		collectionBelowFoldSectionsDesktopStylesRecipe({
			type: 'nearbyCitiesSection',
			consumer,
		});

	const blogSectionStyles = collectionBelowFoldSectionsDesktopStylesRecipe({
		consumer,
	});
	const thingsToDoSectionStyles =
		collectionBelowFoldSectionsDesktopStylesRecipe({
			consumer,
		});
	const breadCrumbContainerStyles =
		collectionBelowFoldSectionsDesktopStylesRecipe({
			consumer,
			type: 'breadCrumbContainer',
		});

	return (
		<>
			<Conditional if={visitingTips?.length >= 1}>
				<LazyComponent placeHolderHeight='344px'>
					<ProTipsSection tipsList={visitingTips} />
				</LazyComponent>
			</Conditional>

			<Conditional if={!!aboutPoiDescription}>
				<LazyComponent placeHolderHeight='326px'>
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
				<LazyComponent placeHolderHeight='380px'>
					<FunFactsSection funFacts={funFacts} />
				</LazyComponent>
			</Conditional>

			<Conditional if={poiName && topReasonsToVisits?.length >= 2}>
				<LazyComponent placeHolderHeight='344px'>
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
				<LazyComponent placeHolderHeight='411px'>
					<div className={highlightsStyles}>
						<CollectionHighlightSection
							highlights={attractionAndMustSeeFeatures}
						/>
					</div>
				</LazyComponent>
			</Conditional>

			<Conditional
				if={
					poiName &&
					transportationOptions &&
					transportationOptions?.length
				}
			>
				<LazyComponent placeHolderHeight='529px'>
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

			<Conditional if={shouldShowBlogsSection}>
				<LazyComponent placeHolderHeight='572px'>
					<div className={blogSectionStyles}>
						<BlogsSection
							posts={blogPosts}
							pageType={pageType}
							collectionId={id}
						/>
					</div>
				</LazyComponent>
			</Conditional>
			<Conditional
				if={
					!shouldShowBlogsSection &&
					consumer === 'entertainmentCollection'
				}
			>
				<div
					style={{ '--size': '40px' } as React.CSSProperties}
					className={spaceBlockStylesRecipe}
				></div>
			</Conditional>
			<LazyComponent placeHolderHeight='456px'>
				<TopAttractionSection
					cityName={displayName}
					lang={lang}
					cityCode={currentCityCode}
					currentCollectionId={id}
					attractionsCountLimit={15}
					useSimilarCollections={
						consumer === 'entertainmentCollection'
					}
				/>
			</LazyComponent>

			<LazyComponent placeHolderHeight='152px'>
				<div className={thingsToDoSectionStyles}>
					<ThingsToDoSection
						cityDisplayName={displayName}
						cityCode={currentCityCode}
						lang={lang}
						showStarredCategories
						overrideStyles={{
							root: thingsToDoSectionRootOverrideStyles,
						}}
					/>
				</div>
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
				<LazyComponent placeHolderHeight='346px'>
					<div className={nearbyCitiesSectionStyles}>
						<NearByCitiesCarousel />
					</div>
				</LazyComponent>
			</Conditional>
			<Conditional if={lang === 'en'}>
				<SpaceBlock space={3} />
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarousel />
				</LazyComponent>
				<SpaceBlock space={4} />
			</Conditional>
			<Conditional if={consumer === 'entertainmentCollection'}>
				<div className={breadCrumbContainerStyles}>
					<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
				</div>
			</Conditional>
			<LazyComponent placeHolderHeight='346px'>
				<DownloadAppSection />
			</LazyComponent>
		</>
	);
};

export default CollectionBelowFoldSectionsDesktop;
