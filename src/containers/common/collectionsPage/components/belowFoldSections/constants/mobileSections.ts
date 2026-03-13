import {
	AboutPoiSectionMobile,
	BlogsSectionMobile,
	CollectionReviewsSectionMobile,
	FunFactsSectionMobile,
	HighlightsSectionMobile,
	NearbyCitiesSectionMobile,
	NearByDestinationsSectionMobile,
	PlanYourVisitSectionMobile,
	ProTipsSectionMobile,
	SimilarCollectionsSectionMobile,
	ThingsToDoSectionMobile,
	WhyVisitSectionMobile,
} from 'Containers/common/collectionsPage/components/belowFoldSections/dynamicImports';
import { similarCollectionsWrapperStyles } from 'Containers/common/collectionsPage/components/belowFoldSections/styles';
import type {
	TBelowFoldSectionConfig,
	TGetMobileSectionsParams,
} from 'Containers/common/collectionsPage/components/belowFoldSections/types';

import { SUB_CATEGORY_ID_DAY_TRIPS } from 'Constants/constants';
import { strings } from 'Constants/strings';

/**
 * Returns below-fold section configurations for Mobile Collections Page
 *
 * @param params - Parameters to configure sections
 * @returns Array of section configurations
 */
export const getMobileSections = ({
	similarCollectionsHeading,
	cityCode,
	isDayTripCollection,
	shouldShowBlogSection,
	secondaryCityCode,
}: TGetMobileSectionsParams): TBelowFoldSectionConfig[] => [
	{
		id: 'nearByDestinations',
		Component: NearByDestinationsSectionMobile,
		condition: isDayTripCollection,
		componentProps: {
			cityCode,
			isDesktop: false,
			subCategoryId: SUB_CATEGORY_ID_DAY_TRIPS,
		},
	},
	{
		id: 'proTips',
		Component: ProTipsSectionMobile,
		sectionHeading: strings.PRO_TIPS_TO_PICK,
		usesSharedFetchRef: true,
	},
	{
		id: 'similarCollections',
		Component: SimilarCollectionsSectionMobile,
		sectionHeading: similarCollectionsHeading,
		wrapperClassName: similarCollectionsWrapperStyles,
		componentProps: {
			secondaryCityCode,
		},
	},
	{
		id: 'aboutPoi',
		Component: AboutPoiSectionMobile,
		usesSharedFetchRef: true,
	},
	{
		id: 'funFacts',
		Component: FunFactsSectionMobile,
		sectionHeading: strings.DID_YOU_KNOW,
		usesSharedFetchRef: true,
	},
	{
		id: 'whyVisit',
		Component: WhyVisitSectionMobile,
		usesSharedFetchRef: true,
	},
	{
		id: 'highlights',
		Component: HighlightsSectionMobile,
		sectionHeading: strings.HIGHLIGHTS,
		usesSharedFetchRef: true,
	},
	{
		id: 'planYourVisit',
		Component: PlanYourVisitSectionMobile,
		sectionHeading: strings.PLAN_YOUR_VISIT,
		usesSharedFetchRef: true,
	},
	{
		id: 'blogs',
		Component: BlogsSectionMobile,
		sectionHeading: strings.BLOG.SECTION_HEADING,
		condition: shouldShowBlogSection,
		placeholderHeight: '600px',
	},
	{
		id: 'thingsToDo',
		Component: ThingsToDoSectionMobile,
		sectionHeading: strings.THINGS_TO_DO.CITY,
	},
	{
		id: 'reviews',
		Component: CollectionReviewsSectionMobile,
	},
	{
		id: 'nearbyCities',
		Component: NearbyCitiesSectionMobile,
		sectionHeading: strings.NEARBY_CITIES_TO_EXPLORE,
		componentProps: {
			cityCode,
		},
		placeholderHeight: '250px',
	},
];
