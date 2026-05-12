import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TCitiesSitemapPageProps } from 'Containers/common/citySitemap/interface';
import {
	MainContainer,
	MwebGridContainer,
	StyledFilterTabsContainer,
	StyledResponsiveGrid,
} from 'Containers/common/citySitemap/style';

import CityCard from 'Components/common/cityCardV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import FilterTabs, { StyledTab } from 'Components/common/filterTabs';
import RenderOneOf from 'Components/common/renderOneOf';

import { trackEvent, trackPageView } from 'Utils/analytics';
import { getCityUrl } from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { CITIES_SITEMAP_FILTERS, PAGE_TYPE } from 'Constants/constants';

const CityVerticalCard = dynamic(() =>
	import(
		/* webpackChunkName: 'CityVerticalCard' */ 'Components/mobile/cityCardsVerticalList'
	).then(C => C.CityVerticalCard),
);
const CitySitemapNonDiscoverableSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CitySitemapNonDiscoverableSection' */ 'Containers/common/citySitemap/citySitemapNonDiscoverableSection'
		),
);

const CitiesSitemap: React.FC<
	React.PropsWithChildren<TCitiesSitemapPageProps>
> = ({
	lang,
	helmetFunctions,
	cityCodes,
	discoverableCityCodes,
	nonDiscoverableCityCodes,
}) => {
	const intl = useIntlAdapter();
	const isMobile = !PlatformUtils.isDesktop();
	const citiesMap = useZStore(getZCitiesMap);
	const router = useRouter();

	const { query } = router;

	const { filter } = query as { filter: string; page: string };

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
			<HelmetUtilities {...helmetFunctions} />
			<div className='container feed-section-header'>
				<FeedSectionHeader
					title={intl.t('DISCOVER_ALL_CITIES_WORLDWIDE')}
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
											intl.t(label as any),
											index,
										)
									}
									className='block btn-text'
								>
									{intl.t(label as any)}
								</a>
							</StyledTab>
						),
					)}
				</FilterTabs>
			</StyledFilterTabsContainer>
			<RenderOneOf positionalConditions={[!isMobile, isMobile]}>
				<div className='core-column-container'>
					<StyledResponsiveGrid className='cities-list-v2-scroll-wrapper'>
						{discoverableCityCodes
							?.filter((cityCode: any) =>
								Boolean(citiesMap?.[cityCode]),
							)
							.map((cityCode: any, index: number) => (
								<CityCard
									city={citiesMap?.[cityCode]}
									ranking={index + 1}
									key={index}
									pageHref={getCityUrl({
										city: citiesMap?.[cityCode],
										paramLang: lang,
									})}
									onClick={() =>
										cityCardClick(cityCode, index)
									}
									showDiscoverableOnly={false}
								/>
							))}
					</StyledResponsiveGrid>
				</div>
				<MwebGridContainer>
					{discoverableCityCodes
						?.filter((cityCode: any) =>
							Boolean(citiesMap?.[cityCode]),
						)
						.map((cityCode: any, index: number) => (
							<CityVerticalCard
								key={cityCode}
								cityDetails={citiesMap?.[cityCode]}
								onCitySelected={({ cityCode }: any) =>
									cityCardClick(cityCode, index)
								}
								paramLang={lang}
								showDiscoverableOnly={false}
								imageSize={'3.25rem'}
							/>
						))}
				</MwebGridContainer>
			</RenderOneOf>
			<Conditional if={filter}>
				<div className='non-discoverable-section'>
					<CitySitemapNonDiscoverableSection
						lang={lang}
						nonDiscoverableCityCodes={nonDiscoverableCityCodes}
					/>
				</div>
			</Conditional>
		</MainContainer>
	);
};

export default CitiesSitemap;
