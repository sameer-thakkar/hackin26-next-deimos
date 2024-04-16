import type { TCity } from 'ReduxTypes/city';

export type TProps = {
	visible: boolean;
	onClose: () => void;
	setFetchNearbyCities?: (...args: any[]) => any;
};

export type TReduxStateProps = {
	citiesMap: Record<string, TCity>;
	closeByCityCodes: Array<string>;
	currentCity?: { displayName: string; cityCode: string; name: string };
	lang: string;
	collectionsMap: Array<Object>;
	collectionIds: Array<string>;
	activeModal: string;
	currentPage: string;
};
