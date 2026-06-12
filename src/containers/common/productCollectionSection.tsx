/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import RenderOneOf from 'Components/common/renderOneOf';
import SearchCardGrid from 'Components/common/searchCardGrid';
import SearchCollectionCardList from 'Components/desktop/searchCategoryCardList';

import { getCityDisplayName } from 'Utils/cityUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	filterSearchResults,
	getTotalUnavailableResults,
} from 'Utils/searchListPage';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	SEARCH_EXPERIENCES_BROWSE_COUNT,
	SEARCH_RESULT_TYPE,
} from 'Constants/constants';

const SearchPageWrapper = styled.div`
	/* 80px gap between every section (collections / browse / similar) */
	display: flex;
	flex-direction: column;
	gap: 5rem;

	/* 80px gap between consecutive section blocks (city + worldwide) */
	& + & {
		margin-top: 5rem;
	}

	.search-count-display {
		margin: 0 auto 1.5rem;
		padding: 0;
		width: 75rem;

		span {
			font-size: ${token('fontSizes.font.size.24')};
			font-weight: ${token('fontWeights.font.weight.600')};
			letter-spacing: ${token('letterSpacings.ls.0')};
			font-family: ${token('fonts.font.family.ht')};
			text-decoration: none;
			text-transform: none;
			line-height: ${token('lineHeights.lh.28')};
		}
	}

	padding-top: ${token('spacing.space.32')};

	@media (max-width: 768px) {
		padding-top: 0px;
		/* 60px gap between every section on mobile */
		gap: 3.75rem;

		& + & {
			margin-top: 3.75rem;
		}

		&:last-child {
			padding-bottom: 3.125rem;
		}

		.search-grid-wrapper {
			grid-gap: 2.3125rem 1rem;
			display: grid;
			grid-template-columns: 1fr;
		}

		/* neutralise the grid's own bottom margin so the flex gap stays exact */
		.search-wrapper {
			margin-bottom: 0;
		}

		.search-count-display {
			padding: 0 1.5rem;
			width: unset;
			margin: 0 0 1.25rem;

			span {
				font-size: ${token('fontSizes.font.size.21')};
				font-weight: ${token('fontWeights.font.weight.600')};
				letter-spacing: ${token('letterSpacings.ls.0')};
				font-family: ${token('fonts.font.family.ht')};
				text-decoration: none;
				text-transform: none;
				line-height: ${token('lineHeights.lh.28')};
			}
		}
	}
`;

const showMoreContainerStyles = css({
	margin: 'auto',
	marginTop: 'space.40',
	minWidth: '12rem',
	width: 'fit-content',

	'@media (max-width: 768px)': {
		minWidth: 'calc(100% - 2.5rem)',
	},
});

type ShowMoreProps = {
	query: string;
	cityCode?: string;
	nextPageUrl: string;
	isWorldWideSearch: boolean;
};
type ProductCollectionSectionProps = {
	searchResults: any;
	query: string;
	lang?: string;
	isFetching: boolean;
	isCityBasedSearch: boolean;
	cityCode: string;
	hasCitySearchResults?: boolean;
	hideCollectionSection?: boolean;
	showMorePressed: ({
		query,
		cityCode,
		nextPageUrl,
		isWorldWideSearch,
	}: ShowMoreProps) => void;
	citiesMap: any;
	splitExperiences?: boolean;
};
const isDesktop = PlatformUtils.isDesktop();
const ProductCollectionSection = ({
	searchResults,
	isCityBasedSearch,
	cityCode,
	showMorePressed,
	query,
	citiesMap,
	lang,
	isFetching,
	hasCitySearchResults,
	splitExperiences,
	hideCollectionSection,
}: ProductCollectionSectionProps) => {
	const intl = useIntlAdapter();
	const {
		products: { hits: productHits, tHits: totalResults, nextPageUrl },
		collections: { hits: collectionHits },
	} = searchResults;

	let filteredProductHits, filteredCollectionHits;

	filteredProductHits = filterSearchResults(productHits)?.map(
		(result: any) => {
			result.resultType = isCityBasedSearch
				? SEARCH_RESULT_TYPE.CITY_EXPERIENCE
				: SEARCH_RESULT_TYPE.WORLDWIDE_EXPERIENCE;
			return result;
		},
	);
	if (isDesktop) {
		filteredCollectionHits = filterSearchResults(collectionHits)?.map(
			(result: any) => {
				result.resultType = isCityBasedSearch
					? SEARCH_RESULT_TYPE.CITY_COLLECTION
					: SEARCH_RESULT_TYPE.WORLDWIDE_COLLECTION;
				return result;
			},
		);
	}

	const totalUnavailableResults = getTotalUnavailableResults(productHits);
	const cityDisplayName = getCityDisplayName(citiesMap, cityCode);
	const collectionsSearchResultHeading = `<span>${
		isCityBasedSearch
			? `${intl.formatMessage(
					'COLLECTIONS_IN',
					'',
			  )}<b>${cityDisplayName}</b>`
			: intl.t('SEARCH_LIST_PAGE.WORLD_COLLECTION')
	}</span>`;
	const productsSearchResultHeading = `<span>${
		isCityBasedSearch
			? intl.t('SEARCH_LIST_PAGE.BROWSE_EXPERIENCES_IN', {
					cityName: cityDisplayName,
			  })
			: hasCitySearchResults
			? intl.t('SEARCH_LIST_PAGE.WORLD_EXPERIENCES')
			: intl.t('SEARCH_LIST_PAGE.BROWSE_EXPERIENCES')
	}</span>`;
	const similarExperiencesHeading = `<span>${intl.t(
		'SEARCH_LIST_PAGE.SIMILAR_EXPERIENCES',
	)}</span>`;

	const showMore =
		productHits.length < totalResults - totalUnavailableResults &&
		nextPageUrl;

	const onShowMoreClick = () => {
		if (isFetching) return;
		showMorePressed({
			query,
			cityCode,
			nextPageUrl,
			isWorldWideSearch: !isCityBasedSearch,
		});
	};

	const renderHeading = (headingHtml: string) => (
		<DangerousHTML
			className={'search-count-display'}
			html={headingHtml.replace(/\r\n/g, '<br>')}
		/>
	);

	const renderGrid = (products: any) => (
		<SearchCardGrid
			products={products}
			query={query}
			showCityName={!!cityCode}
		/>
	);

	const renderShowMore = () => (
		<Conditional if={showMore}>
			<div className={showMoreContainerStyles}>
				<Button
					as='button'
					btnType='black'
					variant='secondary'
					state={isFetching ? 'loading' : 'default'}
					primaryText={intl.t('SHOW_MORE')}
					onClick={onShowMoreClick}
					data-qa-marker='product-collection-show-more'
					data-qa-id='product-collection-show-more'
				/>
			</div>
		</Conditional>
	);

	const renderProductSection = (
		headingHtml: string,
		products: any,
		withShowMore: boolean,
	) => (
		<div className='search-section'>
			{renderHeading(headingHtml)}
			{renderGrid(products)}
			{withShowMore ? renderShowMore() : null}
		</div>
	);
	return (
		<SearchPageWrapper className='search-page-wrapper'>
			<Conditional
				if={!!filteredCollectionHits?.length && !hideCollectionSection}
			>
				<div className='search-section'>
					<DangerousHTML
						className={'search-count-display'}
						html={collectionsSearchResultHeading.replace(
							/\r\n/g,
							'<br>',
						)}
					/>
					<SearchCollectionCardList
						collections={filteredCollectionHits}
						// @ts-expect-error TS(2322): Type '{ collections: any; query: string; lang: str... Remove this comment to see the full error message
						query={query}
						lang={lang}
					/>
				</div>
			</Conditional>

			<Conditional if={!!filteredProductHits?.length}>
				<RenderOneOf positionalConditions={[!!splitExperiences]}>
					<>
						{renderProductSection(
							productsSearchResultHeading,
							filteredProductHits.slice(
								0,
								SEARCH_EXPERIENCES_BROWSE_COUNT,
							),
							false,
						)}

						<Conditional
							if={
								filteredProductHits.length >
								SEARCH_EXPERIENCES_BROWSE_COUNT
							}
						>
							{renderProductSection(
								similarExperiencesHeading,
								filteredProductHits.slice(
									SEARCH_EXPERIENCES_BROWSE_COUNT,
								),
								true,
							)}
						</Conditional>
					</>
					{renderProductSection(
						productsSearchResultHeading,
						filteredProductHits,
						true,
					)}
				</RenderOneOf>
			</Conditional>
		</SearchPageWrapper>
	);
};

export default ProductCollectionSection;
