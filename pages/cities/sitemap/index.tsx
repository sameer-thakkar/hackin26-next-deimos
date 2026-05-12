import React from 'react';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import { fetchCitiesByParams } from 'Services/city/fetchCitiesByParams';
import type { TCity } from 'Zustand/entityTypes/city';

import CitiesSitemap from 'Containers/common/citySitemap';

import {
	getCitySitemapBasePath,
	getCitySitemapPageListURLParams,
} from 'Utils/cityUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';
import {
	getCurrentUrl,
	getFirstQueryValue,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import { intlAdapter } from 'I18n/intlAdapter';
import type { TIntlMessageKey } from 'I18n/messageKeyTypes';

import { wrapper } from 'Store/configureStore';
import { changePage } from 'Actions/page';

import { CITIES_SITEMAP_FILTERS, PAGE_TYPE } from 'Constants/constants';

const CitiesSitemapPage = (props: any) => <CitiesSitemap {...props} />;

const WORLD_CITIES_SITEMAP_LIMIT = 100;
const CONTINENT_CITIES_SITEMAP_LIMIT = 500;

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { req, query } = ctx;
		const currentUrl = getCurrentUrl(req);
		const location = getLocationObjectFromRouter(
			query,
			context.pathname,
			context.asPath,
		);
		const lang = context.lang;
		const filter = getFirstQueryValue(query.filter) || '';
		const page = getFirstQueryValue(query.page);

		const filterConfig = CITIES_SITEMAP_FILTERS.find(
			(filterObj: any) => filterObj.urlParam === filter,
		);
		const continentFilter = filterConfig?.apiParam;
		const citiesFetchLimit = continentFilter
			? CONTINENT_CITIES_SITEMAP_LIMIT
			: WORLD_CITIES_SITEMAP_LIMIT;
		const language = String(lang).toUpperCase();

		const sitemapRequests = [
			store.dispatch(changePage(PAGE_TYPE.CITIES_SITEMAP)),
			fetchCitiesByParams<TCity>({
				filter: continentFilter,
				discoverable: true,
				language,
				limit: citiesFetchLimit,
			}),
			...(continentFilter
				? [
						fetchCitiesByParams<TCity>({
							filter: continentFilter,
							discoverable: false,
							language,
							limit: citiesFetchLimit,
						}),
				  ]
				: []),
		];

		const [
			,
			[, discoverableCitiesResponse, nonDiscoverableCitiesResponse],
		] = await Promise.all([
			loadCommonData(context, store),
			Promise.all(sitemapRequests),
		]);

		const common = getCommonProps(context);

		const intl = intlAdapter({
			messages: common.messages,
		});

		const discoverableCities =
			discoverableCitiesResponse?.discoverableCities ?? [];
		const nonDiscoverableCities =
			nonDiscoverableCitiesResponse?.nonDiscoverableCities ?? [];
		const cities = [...discoverableCities, ...nonDiscoverableCities].filter(
			city => city?.cityCode,
		);
		const cityCodes = cities.map(city => city.cityCode);
		const discoverableCityCodes = discoverableCities.map(
			(city: TCity) => city.cityCode,
		);
		const nonDiscoverableCityCodes = nonDiscoverableCities.map(
			(city: TCity) => city.cityCode,
		);

		if (cities.length) {
			const dedupedCities = Object.values(
				cities.reduce((acc, city) => {
					acc[city.cityCode] = city;
					return acc;
				}, {} as Record<string, TCity>),
			) as TCity[];

			context.zStore.getState().addCities(dedupedCities);
		}

		const urlParams = getCitySitemapPageListURLParams({
			filter,
		});

		const getMetaTitle = () => {
			const filterObject = CITIES_SITEMAP_FILTERS.find(
				(filterObj: { label: string; urlParam: string }) =>
					filterObj.urlParam === filter,
			);
			const filterLabel =
				filterObject?.label !== undefined && filterObject.label !== ''
					? intl.t(filterObject.label as TIntlMessageKey)
					: '';
			return filter
				? intl.formatMessage(
						'CITIES_SITEMAP_META_TITLE_FILTER_PAGE',
						filterLabel,
						page ?? '1',
				  )
				: intl.t('CITIES_SITEMAP_META_TITLE_WORLD_BASE');
		};

		return {
			props: {
				...getAppCommonPageProps(common),
				location,
				lang,
				params: query,
				urlParams,
				cityCodes,
				discoverableCityCodes,
				nonDiscoverableCityCodes,
				helmetFunctions: {
					title: getMetaTitle(),
					metaDescription: intl.t('CITIES_SITEMAP_META_DESCRIPTION'),
					canonicalUrl: getLocalizedSelfCanonicalUrl(
						lang,
						getCitySitemapBasePath({
							filter,
							page,
						}),
					),
					metaTags: getHrefLangTags(
						getCitySitemapBasePath({
							filter,
							page,
						}),
					),
					currentUrl,
				},
			},
		};
	},
);

export default CitiesSitemapPage;
