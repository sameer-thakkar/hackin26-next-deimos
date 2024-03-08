type TReviewCountry = {
	code: string;
	displayName: string;
};

export type TReviewCountries = {
	countries: TReviewCountry[];
	count: number;
};

export type TAggregatedCountriesProps = {
	slideAnimation?: boolean;
	lang?: string;
	reviewCountries: TReviewCountries;
};
