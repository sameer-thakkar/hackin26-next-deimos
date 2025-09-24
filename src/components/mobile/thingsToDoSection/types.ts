import type { IEntity } from '@headout/espeon/components/SliceThingsToDoSection';

export type EntityItem = Omit<IEntity, 'id' | 'isCategory' | 'categoryId'> & {
	id: string | number;
	isCategory: boolean;
	categoryId?: number;
};

export type CategoryInfo = {
	name: string;
	subCategories?: string[];
	urlSlugs: any;
	displayName?: string;
	heading?: string;
};

export type SubCategoryInfo = {
	name: string;
	urlSlugs: Record<string, string>;
	displayName?: string;
	heading?: string;
};
