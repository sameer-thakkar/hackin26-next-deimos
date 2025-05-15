import {
	DEFAULT_CATEGORY_ICON,
	EntertainmentCategoryIconMap,
} from 'Containers/common/entertainmentCollectionPage/constants';

import type { SectionTabInfo } from 'Components/desktop/sectionsTabCarousel/interface';

import { getSectionContainerId } from 'Utils/cityUtils';

import type { TCollectionSection } from 'ReduxTypes/collection';

import { LAZY_COMPONENT_SECTION_WRAPPER_PREFIX } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const getTopShowsSection = (): TCollectionSection => {
	const getTitle = () => {
		return strings.ENTERTAINMENT_COLLECTIONS.TOP_SHOWS;
	};

	const title = getTitle();

	return {
		title,
		type: 'CAROUSEL',
		tourGroupIds: [],
	};
};

export const parseCarouselSection = (
	carouselSections: TCollectionSection[],
): (SectionTabInfo & { ranking: number })[] => {
	const topShowsSection = getTopShowsSection();
	const entertainmentCategoryIconMap = EntertainmentCategoryIconMap();
	const finalCarouselSections: (SectionTabInfo & { ranking: number })[] = [
		topShowsSection,
		...carouselSections,
	].map((section, index) => {
		return {
			...section,
			lazyContainerId: getSectionContainerId({
				type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
				title: section.title,
			}),
			tourGroups: section.tourGroupIds?.map(id => ({ id })) || [],
			isCategory: false,
			icon:
				entertainmentCategoryIconMap[section.title] ||
				DEFAULT_CATEGORY_ICON,
			ranking: index + 1,
		};
	});

	return finalCarouselSections;
};
