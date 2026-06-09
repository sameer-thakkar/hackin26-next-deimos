import { useEffect, useMemo, useRef, useState } from 'react';

import { Text } from '@headout/eevee';
import { applyStylesOverride } from '@headout/espeon/utils/css';

import CategoriesAndSubCategories from 'Components/common/categoriesAndSubCategories';
import RenderOneOf from 'Components/common/renderOneOf';
import StarredCategories from 'Components/common/starredCategories';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/categoryUtils';
import { getStarredCategoriesInfoByCityCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import type {
	IThingsToDoSectionProps,
	TCategoriesAndSubCategoriesMap,
	TStarredCategoriesAndSubCategoriesList,
} from './interface';
import {
	starredCategoriesWrapperOverrideStyles,
	thingsToDoSectionStylesRecipe,
} from './style';

const ThingsToDoSection = ({
	cityDisplayName,
	categoriesAndSubCategoriesInfo,
	starredCategoriesInfo,
	categoryId,
	onScrollIntoView,
	isMobile,
	showStarredCategories: showStarredCategoriesProp = false,
	showRevampedCityPage = false,
	mwebPagePadding = '16px',
	overrideStyles = {},
}: IThingsToDoSectionProps) => {
	const intl = useIntlAdapter();
	const ref = useRef<HTMLDivElement>(null);
	const wrapperRef = useRef<HTMLHeadingElement>(null);
	const isOnScreen = useOnScreen({ ref });
	const isWrapperOnScreen = useOnScreen({
		ref: wrapperRef,
		disconnectAfterOneIntersection: true,
	});
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);
	const showStarredCategories = Boolean(
		showStarredCategoriesProp && starredCategoriesInfo?.length,
	);

	// Transform the data immediately instead of in useEffect
	const filteredEntities = useMemo(
		() =>
			categoryId
				? categoriesAndSubCategoriesInfo.filter(entity =>
						entity.isCategory
							? entity.id !== categoryId
							: entity.categoryId !== categoryId,
				  )
				: categoriesAndSubCategoriesInfo,
		[categoryId, categoriesAndSubCategoriesInfo],
	);

	const categoriesAndSubCategoriesMap = useMemo(() => {
		if (!filteredEntities.length) return new Map();

		const catAndSubCatMap: TCategoriesAndSubCategoriesMap = new Map();

		filteredEntities.forEach(category => {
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
					const parentCategory = catAndSubCatMap.get(categoryId!);
					if (parentCategory?.subCategories) {
						parentCategory.subCategories.push(category);
					}
				}
			}
		});

		return catAndSubCatMap;
	}, [filteredEntities, showStarredCategories]);

	const starredCategoriesAndSubCategoriesList = useMemo(() => {
		if (!showStarredCategories || !starredCategoriesInfo) return [];

		return starredCategoriesInfo
			.map(({ id, rank }) => {
				const entityData = categoriesAndSubCategoriesMap.get(id);
				if (!entityData) return null;

				return {
					entityDetails: entityData.entityDetails,
					rank,
				};
			})
			.filter(Boolean) as TStarredCategoriesAndSubCategoriesList;
	}, [
		showStarredCategories,
		starredCategoriesInfo,
		categoriesAndSubCategoriesMap,
	]);

	// Track viewed event
	useEffect(() => {
		if (
			!isViewedEventTracked &&
			isOnScreen &&
			(starredCategoriesAndSubCategoriesList.length ||
				categoriesAndSubCategoriesMap.size)
		) {
			trackEvent({ eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.VIEWED });
			setIsViewedEventTracked(true);
		}
	}, [
		isOnScreen,
		categoriesAndSubCategoriesMap,
		starredCategoriesAndSubCategoriesList,
		isViewedEventTracked,
	]);

	useEffect(() => {
		if (isWrapperOnScreen) {
			onScrollIntoView?.(wrapperRef);
		}
	}, [isWrapperOnScreen, onScrollIntoView]);

	const trackThemeSelected = ({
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
	};

	const thingsToDoSectionStyles = thingsToDoSectionStylesRecipe({
		showStarredCategories,
		mwebPagePadding,
	});

	const hasStarredCategories =
		showStarredCategories && starredCategoriesAndSubCategoriesList.length;
	const hasCategoriesAndSubCategories =
		!showStarredCategories && categoriesAndSubCategoriesInfo.length;

	if (!(hasStarredCategories || hasCategoriesAndSubCategories)) return null;

	return (
		<div
			className={applyStylesOverride(
				thingsToDoSectionStyles.root,
				overrideStyles.root,
			)}
			ref={wrapperRef}
			data-qa-marker='qaid-browse-by-themes'
		>
			<Text
				as='h2'
				className={applyStylesOverride(
					thingsToDoSectionStyles.heading,
					overrideStyles.heading,
				)}
			>
				{intl.t('THINGS_TO_DO.CITY')}
			</Text>
			<RenderOneOf
				positionalConditions={[
					showStarredCategories,
					!showStarredCategories,
				]}
				noDefault
			>
				<StarredCategories
					starredCategoriesAndSubcategories={
						starredCategoriesAndSubCategoriesList
					}
					overrideStyles={{
						wrapper: starredCategoriesWrapperOverrideStyles.raw({
							mwebPagePadding,
						}),
					}}
					trackClick={trackThemeSelected}
				/>
				<CategoriesAndSubCategories
					className={applyStylesOverride(
						thingsToDoSectionStyles.horizontalTabSection!,
						overrideStyles.horizontalTabSection,
					)}
					subcategoryContainerClassName={applyStylesOverride(
						thingsToDoSectionStyles.subcategoryContainer!,
						overrideStyles.subcategoryContainer,
					)}
					categoriesAndSubcategories={categoriesAndSubCategoriesMap}
					city={cityDisplayName}
					ref={ref}
					trackClick={trackThemeSelected}
					isMobile={isMobile}
					showRevampedCityPage={showRevampedCityPage}
				/>
			</RenderOneOf>
		</div>
	);
};

const mapStateToProps = (state: object, ownProps: any) => ({
	categoriesAndSubCategoriesInfo: getCategoriesAndSubCategoriesInfo(
		state,
		ownProps,
	),
	starredCategoriesInfo: getStarredCategoriesInfoByCityCode({
		state,
		cityCode: ownProps.cityCode,
	}),
});

const ConnectedThingsToDoSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<ThingsToDoSection {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default ConnectedThingsToDoSection;
