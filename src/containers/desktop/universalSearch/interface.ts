import type { TCity } from 'ReduxTypes/city';

export type TProps = {
	location?: any;
	autoScrollOnFocus?: boolean;
	searchLocation: string;
	setFetchNearbyCities?: (...args: any[]) => any;
};

export type TReduxStateProps = {
	citiesMap: Record<string, TCity>;
	closeByCityCodes: Array<string>;
	currentCity: { displayName: string; cityCode: string; name: string };
	showCitiesList: boolean;
	lang: string;
};
