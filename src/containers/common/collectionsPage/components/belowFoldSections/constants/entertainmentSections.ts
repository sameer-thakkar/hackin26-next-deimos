import {
	BlogsSectionDesktop,
	BlogsSectionMobile,
	NearbyCitiesSectionDesktop,
	NearbyCitiesSectionMobile,
	SimilarCollectionsSectionDesktop,
	SimilarCollectionsSectionMobile,
	ThingsToDoSectionDesktop,
	ThingsToDoSectionMobile,
} from 'Containers/common/collectionsPage/components/belowFoldSections/dynamicImports';
import { entertainmentBlogsSectionWrapperStyles } from 'Containers/common/collectionsPage/components/belowFoldSections/styles';
import type {
	TBelowFoldSectionConfig,
	TGetEntertainmentSectionsParams,
} from 'Containers/common/collectionsPage/components/belowFoldSections/types';

import { strings } from 'Constants/strings';

/**
 * Returns below-fold section configurations for Entertainment Collection Page
 * Uses shared components where possible
 *
 * @param params - Parameters to configure sections
 * @returns Array of section configurations
 */
export const getEntertainmentSections = ({
	similarCollectionsHeading,
	cityCode,
	isMobile,
}: TGetEntertainmentSectionsParams): TBelowFoldSectionConfig[] => {
	const BlogsSection = isMobile ? BlogsSectionMobile : BlogsSectionDesktop;
	const SimilarCollectionsSection = isMobile
		? SimilarCollectionsSectionMobile
		: SimilarCollectionsSectionDesktop;
	const ThingsToDoSection = isMobile
		? ThingsToDoSectionMobile
		: ThingsToDoSectionDesktop;
	const NearbyCitiesSection = isMobile
		? NearbyCitiesSectionMobile
		: NearbyCitiesSectionDesktop;

	return [
		{
			id: 'blogs',
			Component: BlogsSection,
			sectionHeading: strings.BLOG.SECTION_HEADING,
			placeholderHeight: isMobile ? '1000px' : '574px',
			wrapperClassName: entertainmentBlogsSectionWrapperStyles,
		},
		{
			id: 'similarCollections',
			Component: SimilarCollectionsSection,
			sectionHeading: similarCollectionsHeading,
		},
		{
			id: 'thingsToDo',
			Component: ThingsToDoSection,
			sectionHeading: strings.THINGS_TO_DO.CITY,
		},
		{
			id: 'nearbyCities',
			Component: NearbyCitiesSection,
			sectionHeading: strings.NEARBY_CITIES_TO_EXPLORE,
			condition: !!cityCode,
			componentProps: {
				cityCode,
			},
			placeholderHeight: isMobile ? '250px' : '300px',
		},
	];
};
