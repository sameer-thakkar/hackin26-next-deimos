import type { TCity } from 'ReduxTypes/city';

export type TCitiesSitemapPageProps = {
	location: {
		query: object;
		pathname: string;
		search: string;
		asPath: string;
		href: string;
	};
	lang: string; // Defaults to 'en'.
	helmetFunctions: {
		title: string;
		metaDescription: string;
		canonicalUrl: string;
		metaTags: {
			rel: string;
			hreflang: string;
			href: string;
		}[];
		currentUrl: string;
	};
	citiesMap: any;
	cityCodes: string[];
	discoverableCityCodes: string[];
	urlParams: string;
};

export type TCitiesSitemapNonDiscoverableSectionProps = {
	urlParams: string;
};

export type TNonDiscoverableCityItemProps = {
	city: TCity;
};
