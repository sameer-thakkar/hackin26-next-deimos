import { TCategoriesAndSubCategoriesMap } from 'Components/common/thingsToDoSection/interface';

export interface ICategoriesAndSubCategoriesProps {
	categoriesAndSubcategories: TCategoriesAndSubCategoriesMap;
	className: string;
	isMobile?: boolean;
	city?: string;
	trackClick?: ({ name, rank }: { name: string; rank?: number }) => void;
}
