import { useMemo, useRef } from 'react';
import { getCurrentCity } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import { SliceThingsToDoSection } from '@headout/espeon/components/SliceThingsToDoSection';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { isBot as isBotSelector } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { useCategoriesAndSubCategoryData } from './hooks/useCategoriesAndSubCategoryData';
import type {
	TCategoriesAndSubCategoriesMap,
	TStarredCategoriesAndSubCategoriesList,
	TThingsToDoSectionProps,
	TTrackingContext,
} from './interface';
import { pageSectionContentStyles } from './style';

const ThingsToDoSection = ({
	onScrollIntoView,
	isMobile,
	showStarredCategories: showStarredCategoriesProp = false,
	mwebPagePadding = '16px',
	overrideStyles = {},
	sectionTitle,
}: TThingsToDoSectionProps) => {
	const intl = useIntlAdapter();
	const cityDisplayName = useZStore(
		state => getCurrentCity(state)?.displayName || '',
	);
	const wrapperRef = useRef<HTMLHeadingElement>(null);
	const isBot = useAppSelector(isBotSelector);
	const categoriesAndSubCategoriesInfo = useCategoriesAndSubCategoryData();

	const starredCategoriesInfo = useZStore(
		state => state.starredCategoriesAndSubCategories,
	);

	const showStarredCategories = Boolean(
		showStarredCategoriesProp && starredCategoriesInfo?.length,
	);

	const categoriesAndSubCategoriesMap = useMemo(() => {
		if (!categoriesAndSubCategoriesInfo.length) return new Map();

		const catAndSubCatMap: TCategoriesAndSubCategoriesMap = new Map();

		categoriesAndSubCategoriesInfo.forEach(category => {
			const { id, isCategory, categoryId } = category;
			if (isCategory) {
				catAndSubCatMap.set(+id, {
					entityDetails: category,
					subCategories: [],
				});
			} else {
				if (showStarredCategories) {
					catAndSubCatMap.set(+id, {
						entityDetails: category,
					});
				} else {
					const parentCategory = categoryId
						? catAndSubCatMap.get(categoryId)
						: undefined;
					if (parentCategory?.subCategories) {
						parentCategory.subCategories.push(category);
					}
				}
			}
		});

		return catAndSubCatMap;
	}, [categoriesAndSubCategoriesInfo, showStarredCategories]);

	const starredCategoriesAndSubcategoriesList = useMemo(() => {
		if (!starredCategoriesInfo) return [];

		return starredCategoriesInfo
			.map(({ categoryId, subCategoryId, rank }) => {
				const entityData = categoriesAndSubCategoriesMap.get(
					categoryId || subCategoryId,
				);
				if (!entityData) return null;

				return {
					entityDetails: entityData.entityDetails,
					rank,
				};
			})
			.filter(Boolean) as TStarredCategoriesAndSubCategoriesList;
	}, [starredCategoriesInfo, categoriesAndSubCategoriesMap]);

	const trackingContext: TTrackingContext = useMemo(
		() => ({
			onStarredCategoryClick: ({
				name,
				rank,
			}: {
				name: string;
				rank?: number;
			}) => {
				trackEvent({
					eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
					[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
					...(typeof rank === 'number' && {
						[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.RANK]: rank,
					}),
				});
			},
			onCategoryTabClick: ({
				categoryName,
			}: {
				categoryName: string;
			}) => {
				trackEvent({
					eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_TAB,
					[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: categoryName,
				});
			},
			onSubCategoryClick: ({ name }: { name: string }) => {
				trackEvent({
					eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
					[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
				});
			},
			onViewAllClick: ({ name }: { name: string }) => {
				trackEvent({
					eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
					[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
				});
			},
		}),
		[],
	);

	const handleSectionViewed = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.VIEWED,
		});
		onScrollIntoView?.(wrapperRef);
	};

	const hasStarredCategories =
		showStarredCategories && starredCategoriesAndSubcategoriesList.length;
	const hasCategoriesAndSubCategories =
		!showStarredCategories && categoriesAndSubCategoriesInfo.length;
	const labels = useMemo(
		() => ({
			viewAll: intl.t('BROWSE_BY_THEMES.VIEW_ALL_CATEGORY'),
		}),
		[intl],
	);

	if (!(hasStarredCategories || hasCategoriesAndSubCategories)) return null;

	return (
		<PageSection
			title={sectionTitle}
			trackingContext={{
				onSectionViewed: handleSectionViewed,
			}}
			overrideStyles={{
				content: pageSectionContentStyles,
			}}
			data-qa-marker='qaid-browse-by-themes-section'
			data-qa-marker-title='qaid-heading-2'
		>
			<SliceThingsToDoSection
				cityDisplayName={cityDisplayName}
				categoriesAndSubCategoriesMap={categoriesAndSubCategoriesMap}
				starredCategoriesAndSubcategoriesList={
					starredCategoriesAndSubcategoriesList
				}
				showStarredCategories={showStarredCategories}
				isMobile={isMobile}
				mwebPagePadding={mwebPagePadding}
				trackingContext={trackingContext}
				overrideStyles={overrideStyles}
				labels={labels}
				isBot={isBot}
			/>
		</PageSection>
	);
};

export default ThingsToDoSection;
