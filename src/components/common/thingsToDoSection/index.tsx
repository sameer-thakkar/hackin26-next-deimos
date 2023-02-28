import React from 'react';
import { connect } from 'react-redux';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HorizontalTabs from 'Components/common/horizontalTabs';

import { thingsToDoProps } from 'Utils/collectionsUtils';
import PlatformUtils from 'Utils/platformUtils';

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
	let showStarredCategories = isOnExperiencePage;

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
				subCategories: !isOnExperiencePage && [],
			});
		} else {
			if (isOnExperiencePage)
				categoriesAndSubCategoriesMap.set(id, {
					entityDetails: category,
				});
			else
				categoriesAndSubCategoriesMap
					.get(categoryId)
					.subCategories.push(category);
		}
	});

	const starredCategoriesAndSubCategoriesList: TStarredCategoriesAndSubCategoriesList =
		[];
	if (isOnExperiencePage) {
		starredCategoriesInfo.forEach(({ id, rank }) => {
			const { entityDetails } = categoriesAndSubCategoriesMap.get(id);
			starredCategoriesAndSubCategoriesList.push({
				entityDetails,
				rank,
			});
		});

		showStarredCategories =
			starredCategoriesAndSubCategoriesList.length > 0;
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

export default connect(thingsToDoProps)(ThingsToDoSection);
