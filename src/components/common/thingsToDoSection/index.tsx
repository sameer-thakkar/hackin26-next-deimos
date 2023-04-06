import React from 'react';
import { connect } from 'react-redux';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HorizontalTabs from 'Components/common/horizontalTabs';

import { thingsToDoProps } from 'Utils/collectionsUtils';

import { strings } from 'Constants/strings';

import {
	ICategoriesAndSubCategories,
	IThingsToDoSectionProps,
	TCategoriesAndSubCategoriesMap,
	TStarredCategoriesAndSubCategoriesList,
} from './interface';
import { ThingsToDoSectionWrapper } from './style';

const ThingsToDoSection = ({
	cityDisplayName,
	categoriesAndSubCategoriesInfo,
	starredCategoriesInfo,
	categoryId,
	isOnExperiencePage,
	onScrollIntoView,
	isMobile,
}: IThingsToDoSectionProps) => {
	let entitiesInfo = [...categoriesAndSubCategoriesInfo];
	const showStarredCategories = Boolean(
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		isOnExperiencePage && starredCategoriesInfo.length,
	);

	if (categoryId) {
		entitiesInfo = entitiesInfo.filter(entity =>
			entity.isCategory
				? entity.id !== categoryId
				: entity.categoryId !== categoryId,
		);
	}

	if (!entitiesInfo.length) return null;

	const categoriesAndSubCategoriesMap: TCategoriesAndSubCategoriesMap =
		new Map<number, ICategoriesAndSubCategories>();

	entitiesInfo.forEach(category => {
		const { id, isCategory, categoryId } = category;
		if (isCategory) {
			categoriesAndSubCategoriesMap.set(id, {
				entityDetails: category,
// @ts-expect-error TS(2322): Type 'false | never[]' is not assignable to type '... Remove this comment to see the full error message
				subCategories:
					(!isOnExperiencePage || !showStarredCategories) && [],
			});
		} else {
			if (showStarredCategories)
				categoriesAndSubCategoriesMap.set(id, {
					entityDetails: category,
				});
			else
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				categoriesAndSubCategoriesMap
// @ts-expect-error TS(2345): Argument of type 'number | undefined' is not assig... Remove this comment to see the full error message
					.get(categoryId)
					.subCategories.push(category);
		}
	});

	const starredCategoriesAndSubCategoriesList: TStarredCategoriesAndSubCategoriesList =
		[];
	if (isOnExperiencePage) {
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		starredCategoriesInfo.forEach(({ id, rank }) => {
			const entityData = categoriesAndSubCategoriesMap.get(id);
			// If category/subcategory doesn't have any active product
			if (!entityData) return;

			const { entityDetails } = entityData;
			starredCategoriesAndSubCategoriesList.push({
				entityDetails,
				rank,
			});
		});
	}

	return (
		<ThingsToDoSectionWrapper $isOnExperiencePage={isOnExperiencePage}>
			<FeedSectionHeader
				title={strings.THINGS_TO_DO.CITY}
				headingType={'h2'}
				newDesignSystem
				onScrollIntoView={onScrollIntoView}
			/>
			<HorizontalTabs
				className={'horizontalTabSection'}
				categoriesAndSubcategories={categoriesAndSubCategoriesMap}
				city={cityDisplayName}
				isMobile={isMobile}
				showStarredCategories={showStarredCategories}
				starredCategoriesAndSubcategories={
					starredCategoriesAndSubCategoriesList
				}
			/>
		</ThingsToDoSectionWrapper>
	);
};

// @ts-expect-error TS(2345): Argument of type '({ cityDisplayName, categoriesAn... Remove this comment to see the full error message
export default connect(thingsToDoProps)(ThingsToDoSection);
