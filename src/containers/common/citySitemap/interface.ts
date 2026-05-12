import type { TCity } from 'Zustand/entityTypes/city';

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
	cityCodes: string[];
	discoverableCityCodes: string[];
	nonDiscoverableCityCodes: string[];
};

export type TCitiesSitemapNonDiscoverableSectionProps = {
	nonDiscoverableCityCodes: string[];
	lang: string;
};

export type TNonDiscoverableCityItemProps = {
	city: TCity;
};
