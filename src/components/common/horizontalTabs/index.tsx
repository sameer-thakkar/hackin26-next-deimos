import React, { useEffect, useRef, useState } from 'react';

import RenderOneOf from 'Components/common/renderOneOf';

import { trackEvent } from 'Utils/analytics';

import useOnScreen from 'Hooks/useOnScreen';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { IHorizontalTabsProps } from 'Components/common/horizontalTabs/interface';
import StarredCategories from 'Components/common/starredCategories';
import CategoriesAndSubCategories from 'Components/common/categoriesAndSubCategories';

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
				starredCategoriesAndSubcategories={
					starredCategoriesAndSubcategories
				}
				city={city}
				trackClick={trackThemeSelected}
				ref={ref}
			/>
			<CategoriesAndSubCategories
				className={className}
				categoriesAndSubcategories={categoriesAndSubcategories}
				city={city}
				ref={ref}
				trackClick={trackThemeSelected}
				isMobile={isMobile}
			/>
		</RenderOneOf>
	);
};

export default HorizontalTabs;
