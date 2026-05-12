import type { GetServerSidePropsContext } from 'next';
import type { ParsedUrlQuery } from 'querystring';
import type { Store } from 'redux';
import type { TAppLocation } from 'src/types/app/types';
import type {
	TCitiesSliceActions,
	TCitiesSliceLoaders,
} from 'Zustand/slices/cities';

import type { getServerTracer, startServerSpan } from 'Utils/serverTrace';

export type TAppBootstrapStore = Store;

export type TAppBootstrapQuery = ParsedUrlQuery & {
	countryCode?: string;
	channel?: string;
	cityId?: string;
};

export type TAssignMessages = (spanParent?: unknown) => Promise<void>;

export type TBootstrapLoaders = Pick<
	TCitiesSliceLoaders,
	'loadCitiesByParams' | 'loadCityDetailById'
> &
	Pick<TCitiesSliceActions, 'changeCity'>;

export type TBootstrapArgs = {
	ctx: GetServerSidePropsContext;
	host: string;
	cookies: Record<string, string>;
	location: TAppLocation;
	query: TAppBootstrapQuery;
	req: GetServerSidePropsContext['req'];
	store: TAppBootstrapStore;
	isAffiliateTraffic: boolean;
	isRewriteFallbackLang: boolean;
	paramLang?: string;
	cookieLang?: string;
	isUABot: boolean;
	assignMessages: TAssignMessages;
	parentSpan: ReturnType<typeof startServerSpan>;
	tracer: ReturnType<typeof getServerTracer>;
	userAgent: string;
	loaders: TBootstrapLoaders;
	skipCookieCityHydration?: boolean;
};

export type TInvalidLanguageResponse = {
	domainConfigLoader: (host: string) => unknown;
	render: () => unknown;
};

export type TLanguageRedirectArgs = {
	store: TAppBootstrapStore;
	ctx: TBootstrapArgs['ctx'];
	res: GetServerSidePropsContext['res'];
	host: string;
	location: Pick<TAppLocation, 'asPath' | 'pathname'>;
	query: TAppBootstrapQuery;
	paramLang?: string;
	cookieLang?: string;
	languageFromUrl?: string;
	isAffiliateTraffic: boolean;
	isRewriteFallbackLang: boolean;
	assignMessages: TAssignMessages;
	getInvalidLanguageResponse: TInvalidLanguageResponse;
};

export type TPromoStore = TAppBootstrapStore;

export type TPromoSyncArgs = {
	ctx: TBootstrapArgs['ctx'];
	cookies: Record<string, string>;
	pathname: string;
	query: Record<string, string | string[] | undefined>;
	store: TPromoStore;
};
