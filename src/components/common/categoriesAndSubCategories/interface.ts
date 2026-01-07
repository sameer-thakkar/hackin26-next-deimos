import type { TCategoriesAndSubCategoriesMap } from 'Components/common/thingsToDoSection/interface';

export interface ICategoriesAndSubCategoriesProps {
	categoriesAndSubcategories: TCategoriesAndSubCategoriesMap;
	className: string;
	isMobile?: boolean;
	city?: string;
	trackClick?: ({ name, rank }: { name: string; rank?: number }) => void;
	onCategoryExpanded?: (categoryName: string) => void;
	showRevampedCityPage?: boolean;
	subcategoryContainerClassName?: string;
}

export type TCategoriesAndSubCategoriesInfoItem = {
	name: string;
	id: string;
	isCategory: boolean;
	as: any;
	actualName: string;
	href?: string;
};
