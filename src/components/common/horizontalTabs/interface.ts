import {
	TCategoriesAndSubCategoriesMap,
	TStarredCategoriesAndSubCategoriesList,
} from '../thingsToDoSection/interface';

export interface IHorizontalTabsProps {
	categoriesAndSubcategories: TCategoriesAndSubCategoriesMap;
	className: string;
	isMobile?: boolean;
	city?: string;
	showStarredCategories?: boolean;
	starredCategoriesAndSubcategories?: TStarredCategoriesAndSubCategoriesList;
}
