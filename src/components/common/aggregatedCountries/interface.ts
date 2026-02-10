type TReviewCountry = {
	code: string;
	displayName: string;
};

export type TReviewCountries = {
	countries: TReviewCountry[];
	count: number;
};

type TAggregatedCountriesProps = {
	slideAnimation?: boolean;
	lang?: string;
	reviewCountries: TReviewCountries;
};
