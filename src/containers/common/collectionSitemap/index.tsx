import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import FilterTabs, { StyledTab } from 'Components/common/filterTabs';
import Paginator from 'Components/common/paginator';
import DwebCollectionCard from 'Components/desktop/collectionCard';
import MwebCollectionCard from 'Components/mobile/collectionCard';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackPageView } from 'Utils/analytics';
import {
	getCollectionSitemapBaseHref,
	getCollectionSitemapBasePath,
	getCollectionSitemapFilterSlug,
	getCollectionSitemapPageSlug,
} from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCollectionsCodes } from 'Utils/stateUtils';
import { getBaseUrlWithLang } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	COLLECTIONS_SITEMAP_FILTERS,
	PAGE_TYPE,
	SITEMAP_PAGE_LIMIT,
} from 'Constants/constants';

import {
	MainContainer,
	StyledFilterTabsContainer,
	StyledPaginatorContainer,
	StyledResponsiveGrid,
} from './style';

const MwebWhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "WhyHeadoutStrip" */ 'Components/mobile/whyHeadoutStrip'
		),
);

type CollectionSitemapPageProps = {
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
	collectionsByIdMap: any;
	collectionCodes: string[];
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
		? `${getBaseUrlWithLang(lang)}${getCollectionSitemapBasePath({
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
		? `${getBaseUrlWithLang(lang)}${getCollectionSitemapBasePath({
				filter,
				page: page && +page - 1,
				lang,
		  })}`
		: undefined;
};

const CollectionSitemap: React.FC<
	React.PropsWithChildren<CollectionSitemapPageProps>
> = ({ helmetFunctions, collectionCodes, urlParams, lang }) => {
	const intl = useIntlAdapter();
	const isMobile = !PlatformUtils.isDesktop();
	const router = useRouter();
	const { total } =
		useAppSelector(state => state?.collectionsList?.[urlParams]) ?? {};
	const totalPages = Math.ceil(total / SITEMAP_PAGE_LIMIT);

	const { query } = router;

	const { filter, page = 'p-1' } = query as { filter: string; page: string };
	const filterSlug = getCollectionSitemapFilterSlug(filter);
	const pageSlug = getCollectionSitemapPageSlug(page);

	const paginatorBasePath = getCollectionSitemapBasePath({
		filter: filterSlug,
		lang,
	});

	useEffect(() => {
		trackPageView({
			pageType: PAGE_TYPE.COLLECTIONS_SITEMAP,
		});
	}, []);

	useEffect(() => {
		if (!filterSlug) return;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SITEMAP.COLLECTIONS_FILTERED,
			[ANALYTICS_PROPERTIES.NO_OF_COLLECTIONS]: collectionCodes.length,
			[ANALYTICS_PROPERTIES.FILTER_VALUE]: filterSlug,
		});
	}, [collectionCodes, filterSlug]);

	const trackFilterApplied = (filter: string, index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SITEMAP.COLLECTION_FILTER_APPLIED,
			Ranking: index + 1,
			filter,
		});
	};

	const collectionCardClick = (collectionId: string, index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SITEMAP.COLLECTION_CARD_CLICKED,
			CollectionId: collectionId,
			Ranking: index + 1,
		});
	};

	return (
		<MainContainer>
			<HelmetUtilities
				{...helmetFunctions}
				nextUrl={getPaginatedNextUrl({
					filter: filterSlug,
					page: pageSlug,
					lang,
					total: totalPages,
				})}
				prevUrl={getPaginatedPrevUrl({
					filter: filterSlug,
					page: pageSlug,
					lang,
				})}
			/>
			<div className='container feed-section-header'>
				<FeedSectionHeader
					title={intl.t('DISCOVER_TOP_THINGS_WORLDWIDE')}
					headingType={'h1'}
				/>
			</div>
			<StyledFilterTabsContainer>
				<FilterTabs>
					{COLLECTIONS_SITEMAP_FILTERS.map(
						({ label, urlParam }, index) => (
							<StyledTab
								className={
									(index === 0 && !filterSlug) ||
									urlParam === filterSlug
										? 'selected'
										: ''
								}
								key={label}
							>
								<a
									href={
										!urlParam
											? '/collections/'
											: `/collections/filter-${urlParam}/`
									}
									onClick={() =>
										trackFilterApplied(label, index)
									}
									className='block btn-text'
								>
									{/* @ts-ignore-next-line. To be fixed by the code owner */}
									{index === 0 ? intl.t('TOP_100') : label}
								</a>
							</StyledTab>
						),
					)}
				</FilterTabs>
			</StyledFilterTabsContainer>
			<div className='core-column-container'>
				<StyledResponsiveGrid className='collections-list-v2-scroll-wrapper'>
					{collectionCodes?.map((collectionId: string, index) =>
						isMobile ? (
							<MwebCollectionCard
								key={collectionId}
								id={collectionId}
								index={index}
								onCardClick={() =>
									collectionCardClick(collectionId, index)
								}
								appendCityCode={false}
								parentIdentifier={createSanitisedIdentifer(
									intl.t('DISCOVER_TOP_THINGS_WORLDWIDE'),
								)}
							/>
						) : (
							<DwebCollectionCard
								key={collectionId}
								id={collectionId}
								index={index}
								onCardClick={() =>
									collectionCardClick(collectionId, index)
								}
								appendCityCode={false}
								parentIdentifier={createSanitisedIdentifer(
									intl.t('DISCOVER_TOP_THINGS_WORLDWIDE'),
								)}
							/>
						),
					)}
				</StyledResponsiveGrid>
			</div>
			<Conditional if={filterSlug && totalPages > 1}>
				<StyledPaginatorContainer>
					<Paginator
						currentPage={Number(pageSlug)}
						totalPages={totalPages}
						basePath={paginatorBasePath}
						baseHref={getCollectionSitemapBaseHref({
							filter,
							lang,
						})}
					/>
				</StyledPaginatorContainer>
			</Conditional>
			<Conditional if={isMobile}>
				<MwebWhyHeadoutStrip />
			</Conditional>
		</MainContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	paramLang: ownProps.paramLang,
	collectionCodes: getCollectionsCodes(state, ownProps.urlParams),
});

const ConnectedCollectionSitemap = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<CollectionSitemap {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default ConnectedCollectionSitemap;
