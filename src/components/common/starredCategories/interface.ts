import type { TStarredCategoriesAndSubCategoriesList } from 'Components/common/thingsToDoSection/interface';

export interface IStarredCategoriesProps {
	city?: string;
	starredCategoriesAndSubcategories: TStarredCategoriesAndSubCategoriesList;
	isMobile?: boolean;
	trackClick?: ({ name, rank }: { name: string; rank?: number }) => void;
}
