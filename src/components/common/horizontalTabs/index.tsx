import React, { useEffect, useRef, useState } from 'react';

import CategoriesAndSubCategories from 'Components/common/categoriesAndSubCategories';
import { IHorizontalTabsProps } from 'Components/common/horizontalTabs/interface';
import RenderOneOf from 'Components/common/renderOneOf';
import StarredCategories from 'Components/common/starredCategories';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const HorizontalTabs = ({
	categoriesAndSubcategories,
	className,
	city,
	isMobile,
	showStarredCategories,
	starredCategoriesAndSubcategories,
}: IHorizontalTabsProps) => {
	const ref = useRef<HTMLDivElement>();
	const isOnScreen = useOnScreen({ ref });
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	useEffect(() => {
		if (
			!isViewedEventTracked &&
			isOnScreen &&
			(starredCategoriesAndSubcategories || categoriesAndSubcategories)
		) {
			trackEvent({ eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.VIEWED });
			setIsViewedEventTracked(true);
		}
	}, [
		isOnScreen,
		categoriesAndSubcategories,
		starredCategoriesAndSubcategories,
	]);

	const trackThemeSelected = ({
		name,
		rank,
	}: {
		name: string;
		rank?: number;
	}) => {
		if (rank)
			trackEvent({
				eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
				[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
				[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.RANK]: rank,
			});
		else
			trackEvent({
				eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
				[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
			});
	};

	return (
		<RenderOneOf
			positionalConditions={[
				showStarredCategories,
				!showStarredCategories,
			]}
			noDefault
		>
			<StarredCategories
				// @ts-expect-error TS(2322): Type 'TStarredCategoriesAndSubCategoriesList | und... Remove this comment to see the full error message
				starredCategoriesAndSubcategories={
					starredCategoriesAndSubcategories
				}
				city={city}
				trackClick={trackThemeSelected}
				// @ts-expect-error TS(2322): Type 'MutableRefObject<HTMLDivElement | undefined>... Remove this comment to see the full error message
				ref={ref}
			/>
			<CategoriesAndSubCategories
				className={className}
				categoriesAndSubcategories={categoriesAndSubcategories}
				city={city}
				// @ts-expect-error TS(2322): Type 'MutableRefObject<HTMLDivElement | undefined>... Remove this comment to see the full error message
				ref={ref}
				trackClick={trackThemeSelected}
				isMobile={isMobile}
			/>
		</RenderOneOf>
	);
};

export default HorizontalTabs;
