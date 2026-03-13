import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';

import { getEntertainmentSectionIconName } from 'Containers/common/entertainmentCollectionPage/utils';

import type { TSectionTabInfo } from 'Components/common/sectionsTabCarousel/types';

import { getSectionContainerId } from 'Utils/cityUtils';

import { LAZY_COMPONENT_SECTION_WRAPPER_PREFIX } from 'Constants/constants';

/**
 * Transform sections metadata from API to carousel tab info format
 * TOP_SHOWS should now come from the API metadata, not manually added
 */
export const transformSectionsToTabInfo = (
	sections: TSectionMetadata[],
): (TSectionTabInfo & { ranking: number })[] => {
	return sections.map((section, index) => ({
		type: section.name, // Use 'name' as the type identifier
		title: section.displayName,
		lazyContainerId: getSectionContainerId({
			type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
			title: section.displayName,
		}),
		// tourGroups is required by SectionTabInfo but not used in entertainment collections
		tourGroups: [],
		iconName: getEntertainmentSectionIconName(section),
		ranking: index + 1,
	}));
};
