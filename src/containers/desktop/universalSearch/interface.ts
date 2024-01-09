export type TProps = {
	location?: any;
	autoScrollOnFocus?: boolean;
	searchLocation: string;
	setFetchNearbyCities?: (...args: any[]) => any;
};

export type TReduxStateProps = {
	citiesMap: Array<Object>;
	closeByCityCodes: Array<string>;
	currentCity: { displayName: string; cityCode: string; name: string };
	showCitiesList: boolean;
	lang: string;
};
