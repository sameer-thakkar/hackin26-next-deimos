import type { ECollectionType } from 'ReduxTypes/collection';

export type TCollectionsPageProps = {
	id: number;
	collectionType: ECollectionType;
	lang: string;
	payloadLongFormContent?: Record<string, any>;
	helmetFunctions: Record<string, unknown>;
	query?: {
		product_id?: string;
		utm_source?: string;
		utm_medium?: string;
		city?: string;
	};
};

export enum ECollectionCardFilter {
	ALL = 'all',
	TODAY = 'today',
	TOMORROW = 'tomorrow',
}

export type TCollectionVideo = {
	url: string;
	fallbackImage: { url: string; altText: string };
};

export type TIdleCallback = (
	cb: () => void,
	opts?: { timeout: number },
) => number;
export type TCancelIdleCallback = (handle: number) => void;
export type TIdleWindow = Window & {
	requestIdleCallback?: TIdleCallback;
	cancelIdleCallback?: TCancelIdleCallback;
};
