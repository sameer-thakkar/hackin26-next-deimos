export type TThingsToDoSectionProps = {
	isMobile?: boolean;
	heading?: string;
};

export type TEntity = {
	actualName: string;
	name?: string;
	id: number;
	isCategory: boolean;
	as: string;
	heading?: string;
	categoryId?: number;
};

export type TCategoryInfo = {
	name: string;
	urlSlugs: Record<string, string>;
	displayName?: string;
	heading?: string;
	subCategories?: string[];
};

export type TSubCategoryInfo = {
	name: string;
	urlSlugs: Record<string, string>;
	displayName?: string;
	heading?: string;
};
