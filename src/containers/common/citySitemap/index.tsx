import React, { useEffect } from 'react';
import { connect, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import CityCard from 'Components/common/cityCardV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import FilterTabs, { StyledTab } from 'Components/common/filterTabs';
import Paginator from 'Components/common/paginator';
import { CityVerticalCard } from 'Components/mobile/cityCardsVerticalList';

import { trackEvent, trackPageView } from 'Utils/analytics';
import {
	getCitySitemapBaseHref,
	getCitySitemapBasePath,
	getCityUrl,
} from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCitiesCodes, getCitiesMap } from 'Utils/stateUtils';
import { getBaseUrlWithLang } from 'Utils/urlUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CITIES_SITEMAP_FILTERS,
	PAGE_TYPE,
	SITEMAP_PAGE_LIMIT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	MainContainer,
	MwebGridContainer,
	StyledFilterTabsContainer,
	StyledPaginatorContainer,
	StyledResponsiveGrid,
} from './style';

type CitiesPageProps = {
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
	urlParams: string;
};

const getPaginatedNextUrl = ({
	filter,
	page,
	lang,
	total,
}: {
	filter?: string;
	page?: string;
	total: number;
	lang?: string;
}) => {
	return page && +page + 1 <= total
		? `${getBaseUrlWithLang(lang)}${getCitySitemapBasePath({
				filter,
				page: page && +page + 1,
		  })}`
		: undefined;
};

const getPaginatedPrevUrl = ({
	filter,
	page,
	lang,
}: {
	filter?: string;
	page?: string;
	lang?: string;
}) => {
	return page && +page - 1 > 0
		? `${getBaseUrlWithLang(lang)}${getCitySitemapBasePath({
				filter,
				page: page && +page - 1,
				lang,
		  })}`
		: undefined;
};

const CitiesSitemap: React.FC<CitiesPageProps> = ({
	lang,
	helmetFunctions,
	citiesMap,
	cityCodes,
	urlParams,
}) => {
	const isMobile = !PlatformUtils.isDesktop();
	const router = useRouter();
	const { total } = useSelector(
		(state: any) => state?.citiesList?.[urlParams],
	);
	const totalPages = Math.ceil(total / SITEMAP_PAGE_LIMIT);

	const { query } = router;

	const { filter, page = '1' } = query as { filter: string; page: string };
	const paginatorBasePath = getCitySitemapBasePath({
		filter,
		lang,
	});

	useEffect(() => {
		trackPageView({
			pageType: PAGE_TYPE.CITIES_SITEMAP,
		});
	}, []);

	useEffect(() => {
		if (!filter) return;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SITEMAP.CITIES_FILTERED,
			[ANALYTICS_PROPERTIES.NO_OF_CITIES]: cityCodes.length,
			[ANALYTICS_PROPERTIES.FILTER_VALUE]: filter,
		});
	}, [cityCodes, filter]);

	const trackFilterApplied = (filter: string, index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SITEMAP.CITY_FILTER_APPLIED,
			Ranking: index + 1,
			filter,
		});
	};
	const cityCardClick = (cityName: string, index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SITEMAP.CITY_CARD_CLICKED,
			City: cityName,
			Ranking: index + 1,
		});
	};

	return (
		<MainContainer>
			<HelmetUtilities
				{...helmetFunctions}
				//@ts-expect-error
				nextUrl={getPaginatedNextUrl({
					filter,
					page,
					lang,
					total: totalPages,
				})}
				prevUrl={getPaginatedPrevUrl({
					filter,
					page,
					lang,
				})}
			/>
			<div className='container feed-section-header'>
				<FeedSectionHeader
					title={strings.DISCOVER_ALL_CITIES_WORLDWIDE}
					headingType={'h1'}
				/>
			</div>
			<StyledFilterTabsContainer>
				<FilterTabs>
					{CITIES_SITEMAP_FILTERS.map(
						({ label, urlParam }, index) => (
							<StyledTab
								className={
									(index === 0 && !filter) ||
									urlParam === filter
										? 'selected'
										: ''
								}
								key={label}
							>
								<a
									href={
										!urlParam
											? '/cities/'
											: `/cities/filter-${urlParam}/`
									}
									onClick={() =>
										trackFilterApplied(
											strings[label],
											index,
										)
									}
									className='block btn-text'
								>
									{strings[label]}
								</a>
							</StyledTab>
						),
					)}
				</FilterTabs>
			</StyledFilterTabsContainer>
			<Conditional if={!isMobile}>
				<div className='core-column-container'>
					<StyledResponsiveGrid className='cities-list-v2-scroll-wrapper'>
						{cityCodes?.map((cityCode: any, index: number) => (
							<CityCard
								city={citiesMap?.[cityCode]}
								key={index}
								pageHref={getCityUrl({
									city: citiesMap?.[cityCode],
									paramLang: lang,
								})}
								onClick={() => cityCardClick(cityCode, index)}
								showDiscoverableOnly={false}
							/>
						))}
					</StyledResponsiveGrid>
				</div>
			</Conditional>

			<Conditional if={isMobile}>
				<MwebGridContainer>
					{cityCodes?.map((cityCode: any, index: number) => (
						<CityVerticalCard
							key={cityCode}
							cityDetails={citiesMap?.[cityCode]}
							onCitySelected={({ cityCode }: any) =>
								cityCardClick(cityCode, index)
							}
							paramLang={lang}
							showDiscoverableOnly={false}
							imageSize={'5.2rem'}
						/>
					))}
				</MwebGridContainer>
			</Conditional>
			<Conditional if={filter && totalPages > 1}>
				<StyledPaginatorContainer>
					<Paginator
						currentPage={Number(page)}
						totalPages={totalPages}
						basePath={paginatorBasePath}
						baseHref={getCitySitemapBaseHref({
							filter,
							lang,
						})}
					/>
				</StyledPaginatorContainer>
			</Conditional>
		</MainContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	paramLang: ownProps.paramLang,
	cityCodes: getCitiesCodes(state, ownProps.urlParams),
	citiesMap: getCitiesMap(state),
});

export default connect(mapStateToProps)(CitiesSitemap);
