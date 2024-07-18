import type { TCity } from 'ReduxTypes/city';

export type TProps = {
	location?: any;
	autoScrollOnFocus?: boolean;
	searchLocation: string;
};

export type TReduxStateProps = {
	citiesMap: Record<string, TCity>;
	currentCity: { displayName: string; cityCode: string; name: string };
	showCitiesList: boolean;
	lang: string;
};
