import type { TCity } from 'ReduxTypes/city';

export type TProps = {
	visible: boolean;
	onClose: () => void;
};

export type TReduxStateProps = {
	citiesMap: Record<string, TCity>;
	currentCity?: { displayName: string; cityCode: string; name: string };
	lang: string;
	collectionsMap: Array<Object>;
	collectionIds: Array<string>;
	activeModal: string;
	currentPage: string;
};
