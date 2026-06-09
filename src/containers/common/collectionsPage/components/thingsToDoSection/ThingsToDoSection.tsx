import { useMemo } from 'react';
import {
	getCurrentCity,
	getCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import { SliceThingsToDoSection } from '@headout/espeon/components/SliceThingsToDoSection';

import { ThingsToDoSectionSkeletonWrapper } from 'Containers/common/collectionsPage/components/thingsToDoSection/components/ThingsToDoSectionSkeletonWrapper';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { trackSectionViews } from 'Utils/analytics';
import {
	getCurrentLanguageCode,
	isBot as isBotSelector,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import { useCategoriesData } from './hooks/useCategoriesData';
import { useThingsToDoTracking } from './hooks/useThingsToDoTracking';
import { QA_MARKERS } from './constants';
import { pageSectionOverrideStyles } from './styles';
import type { TThingsToDoSectionProps } from './types';

export const ThingsToDoSection = ({
	isMobile = false,
	heading,
}: TThingsToDoSectionProps) => {
	const intl = useIntlAdapter();
	const cityDisplayName = useZStore(
		state => getCurrentCity(state)?.displayName || '',
	);
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const lang = useAppSelector(getCurrentLanguageCode);
	const isBot = useAppSelector(isBotSelector);
	const { loadCategoriesByCity, categoryListExists, dataLoaded } = useZStore(
		state => ({
			loadCategoriesByCity: state.loadCategoriesByCity,
			categoryListExists: !!state.categoryList[currentCityCode]?.length,
			dataLoaded: state.categoryListDataLoaded[currentCityCode] ?? false,
		}),
	);

	const shouldFetch = !categoryListExists && !dataLoaded;

	const { loading, error } = useFetchQuery(
		[currentCityCode, lang],
		() => loadCategoriesByCity(currentCityCode, lang),
		{ enabled: shouldFetch },
	);

	// Get processed categories data
	const {
		categoriesAndSubCategoriesMap,
		starredCategoriesAndSubcategoriesList,
		showStarredCategories,
	} = useCategoriesData();

	// Get tracking context
	const trackingContext = useThingsToDoTracking();

	const handleSectionViewed = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.BROWSE_BY_THEMES,
		);
	}, []);

	const hasStarredCategories =
		showStarredCategories && starredCategoriesAndSubcategoriesList.length;
	const hasCategoriesAndSubCategories =
		!showStarredCategories && categoriesAndSubCategoriesMap.size > 0;

	const pageSectionStyles = pageSectionOverrideStyles.raw();

	if (loading || !dataLoaded)
		return (
			<ThingsToDoSectionSkeletonWrapper
				isMobile={isMobile}
				showStarredCategories
			/>
		);

	if (error || !(hasStarredCategories || hasCategoriesAndSubCategories))
		return null;

	return (
		<PageSection
			title={heading}
			trackingContext={{
				onSectionViewed: handleSectionViewed,
			}}
			overrideStyles={pageSectionStyles}
			data-qa-marker={QA_MARKERS.SECTION}
			data-qa-marker-title={QA_MARKERS.HEADING}
		>
			<SliceThingsToDoSection
				cityDisplayName={cityDisplayName}
				categoriesAndSubCategoriesMap={categoriesAndSubCategoriesMap}
				starredCategoriesAndSubcategoriesList={
					starredCategoriesAndSubcategoriesList
				}
				showStarredCategories={showStarredCategories}
				isMobile={isMobile}
				trackingContext={trackingContext}
				labels={{
					viewAll: intl.t('BROWSE_BY_THEMES.VIEW_ALL_CATEGORY'),
				}}
				mwebPagePadding='16px'
				isBot={isBot}
			/>
		</PageSection>
	);
};
