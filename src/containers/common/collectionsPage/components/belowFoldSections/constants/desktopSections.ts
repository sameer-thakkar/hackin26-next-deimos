import {
	AboutPoiSectionDesktop,
	BlogsSectionDesktop,
	CollectionReviewsSectionDesktop,
	FunFactsSectionDesktop,
	HighlightsSectionDesktop,
	NearbyCitiesSectionDesktop,
	NearByDestinationsSectionDesktop,
	PlanYourVisitSectionDesktop,
	ProTipsSectionDesktop,
	SimilarCollectionsSectionDesktop,
	ThingsToDoSectionDesktop,
	WhyVisitSectionDesktop,
} from 'Containers/common/collectionsPage/components/belowFoldSections/dynamicImports';
import { similarCollectionsWrapperStyles } from 'Containers/common/collectionsPage/components/belowFoldSections/styles';
import type {
	TBelowFoldSectionConfig,
	TGetDesktopSectionsParams,
} from 'Containers/common/collectionsPage/components/belowFoldSections/types';

import { SUB_CATEGORY_ID_DAY_TRIPS } from 'Constants/constants';

/**
 * Returns below-fold section configurations for Desktop Collections Page
 *
 * @param params - Parameters to configure sections
 * @returns Array of section configurations
 */
export const getDesktopSections = ({
	similarCollectionsHeading,
	cityCode,
	isDayTripCollection,
	shouldShowBlogSection,
	secondaryCityCode,
	intl,
}: TGetDesktopSectionsParams): TBelowFoldSectionConfig[] => [
	{
		id: 'nearByDestinations',
		Component: NearByDestinationsSectionDesktop,
		condition: isDayTripCollection && !!cityCode,
		componentProps: {
			cityCode,
			isDesktop: true,
			subCategoryId: SUB_CATEGORY_ID_DAY_TRIPS,
		},
	},
	{
		id: 'proTips',
		Component: ProTipsSectionDesktop,
		sectionHeading: intl.t('PRO_TIPS_TO_PICK'),
		usesSharedFetchRef: true,
	},
	{
		id: 'similarCollections',
		Component: SimilarCollectionsSectionDesktop,
		sectionHeading: similarCollectionsHeading,
		wrapperClassName: similarCollectionsWrapperStyles,
		componentProps: {
			secondaryCityCode,
		},
	},
	{
		id: 'aboutPoi',
		Component: AboutPoiSectionDesktop,
		usesSharedFetchRef: true,
	},
	{
		id: 'funFacts',
		Component: FunFactsSectionDesktop,
		sectionHeading: intl.t('DID_YOU_KNOW'),
		usesSharedFetchRef: true,
	},
	{
		id: 'whyVisit',
		Component: WhyVisitSectionDesktop,
		usesSharedFetchRef: true,
	},
	{
		id: 'highlights',
		Component: HighlightsSectionDesktop,
		sectionHeading: intl.t('HIGHLIGHTS'),
		usesSharedFetchRef: true,
	},
	{
		id: 'planYourVisit',
		Component: PlanYourVisitSectionDesktop,
		sectionHeading: intl.t('PLAN_YOUR_VISIT'),
		usesSharedFetchRef: true,
	},
	{
		id: 'blogs',
		Component: BlogsSectionDesktop,
		sectionHeading: intl.t('BLOG.SECTION_HEADING'),
		placeholderHeight: '570px',
		condition: shouldShowBlogSection,
	},
	{
		id: 'thingsToDo',
		Component: ThingsToDoSectionDesktop,
		sectionHeading: intl.t('THINGS_TO_DO.CITY'),
	},
	{
		id: 'reviews',
		Component: CollectionReviewsSectionDesktop,
	},
	{
		id: 'nearbyCities',
		Component: NearbyCitiesSectionDesktop,
		sectionHeading: intl.t('NEARBY_CITIES_TO_EXPLORE'),
		condition: !!cityCode,
		componentProps: {
			cityCode,
		},
		placeholderHeight: '300px',
	},
];
