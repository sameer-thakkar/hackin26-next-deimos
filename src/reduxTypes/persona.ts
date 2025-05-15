import type { SetOptional } from 'type-fest';

import type { MediaType, TMedia } from 'ReduxTypes/generics';

export type TPersona = {
	id: number;
	name: string;
	displayName: string;
	heading: string;
	subtext?: string | null;
	icon: string;
	image?: TMedia<MediaType.IMAGE>;
	metaTitle?: string | null;
	metaDescription?: string | null;
	urlSlugs: { [lang: string]: string };
	noIndex: boolean;
	canonicalUrl: string | null;
};

type TResponse = {
	personaAffinities: Omit<TPersona, 'icon'>[];
};

export type TPersonaActionParam = {
	response: TResponse;
	city: string;
};

export type TPersonaThunkParam = {
	city: string;
	productCountFilter?: number;
	includeUnavailable?: boolean;
	includeHidden?: boolean;
};

type TMinifiedCategory = {
	displayName: string;
	id: number;
	name: string;
	rank: number;
};

export type TCategoryResponse = {
	categories: TMinifiedCategory[];
	subCategories: TMinifiedCategory[];
};

export type TPersonaCategoryActionParam = {
	response: TCategoryResponse;
	city: string;
	personaAffinityId: number;
};

export type TPersonaCategoryThunkParam = Omit<
	TPersonaThunkParam,
	'productCountFilter'
> & {
	personaAffinityId: number;
	categoryProductCountFilter?: number;
};

export type TPersonaProductListThunkParam = Omit<
	TPersonaThunkParam,
	'productCountFilter'
> & {
	personaAffinityId: number;
	useSeatMap?: boolean;
	limit?: number;
	offset?: number;
	categories?: number[];
	subCategories?: number[];
	req?: any;
};

export type TCategory = {
	id: number;
	isCategory: boolean;
	displayName: string;
	name: string;
	rank: number;
};

export type TReduxState = {
	[city: string]: SetOptional<TResponse, 'personaAffinities'> & {
		[personaId: number]: {
			availableCategories: TCategory[];
		};
	} & {
		isFetching: boolean;
	};
};

export type TCityProductListThunkParam = {
	cityCode?: string;
	sortType?: string;
	filterType?: string;
	limit?: string | number;
	offset?: string | number;
	subCategories?: (number | string)[];
	pageNumber?: number;
	collectionId?: string;
	productFeedKeyIdentifier?: string;
};

export type TCollectionProductListThunkParam = {
	sortType?: string;
	limit?: string | number;
	offset?: string | number;
	collectionId?: string;
	productFeedKeyIdentifier?: string;
	useSeatMapPrices?: boolean;
	includeHidden?: boolean;
	includeUnavailable?: boolean;
	nextPage?: boolean;
};

export type TCollectionProductCardsThunkParam = {
	sortType?: string;
	limit?: string | number;
	offset?: string | number;
	collectionId?: string;
	productFeedKeyIdentifier?: string;
	nextPage?: boolean;
};
