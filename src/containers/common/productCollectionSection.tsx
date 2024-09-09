/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import ButtonSpinner from 'Components/common/buttonSpinner';
import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import SearchCardGrid from 'Components/common/searchCardGrid';
import SearchCollectionCardList from 'Components/desktop/searchCategoryCardList';

import { getCityDisplayName } from 'Utils/cityUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	filterSearchResults,
	getTotalUnavailableResults,
} from 'Utils/searchListPage';

import { SEARCH_RESULT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchPageWrapper = styled.div`
	.search-count-display {
		font-family: halyard-text, -apple-system, BlinkMacSystemFont, Segoe UI,
			Roboto, Helvetica, Arial, sans-serif;
		margin: 0 auto;
		padding: 2.5rem 0 1.25rem;
		width: 75rem;

		span {
			font-size: 1.25rem;
			font-weight: 300;
		}
	}

	@media (max-width: 768px) {
		padding-bottom: 3.125rem;

		.search-grid-wrapper {
			grid-gap: 2.3125rem 1rem;
			display: grid;
			grid-template-columns: 1fr;
		}

		.search-count-display {
			padding: 0 1.5rem 1.25rem;
			width: unset;
			margin: unset;

			span {
				font-size: 0.875rem;
				line-height: 1.6;
			}
		}
	}
`;

const ShowMoreButton = styled.button`
	display: flex;
	justify-content: center;
	align-items: center;
	border: 1px solid ${colors.GREY_DS.G2};
	border-radius: 8px;
	height: 3rem;
	padding: 0.6875rem 2.5rem 0.8125rem;
	margin: 0.625rem auto 0;
	width: 90%;
	max-width: 100%;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
	@media(min-width: 768px) {
		padding: 0;
		width: initial;
		min-width: 9.375rem;
		margin: 2.5rem auto 0;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)}
	}
`;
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
	showMorePressed: ({
		query,
		cityCode,
		nextPageUrl,
		isWorldWideSearch,
	}: ShowMoreProps) => void;
	citiesMap: any;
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
}: ProductCollectionSectionProps) => {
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
			? `${strings.formatString(
					strings.COLLECTIONS_IN,
					'',
			  )}<b>${cityDisplayName}</b>`
			: strings.SEARCH_LIST_PAGE.WORLD_COLLECTION
	}</span>`;
	const productsSearchResultHeading = `<span>${
		isCityBasedSearch
			? strings.formatString(
					strings.EXPERIENCES_IN,
					'',
					`<b>${cityDisplayName}</b>`,
			  )
			: strings.SEARCH_LIST_PAGE.WORLD_EXPERIENCES
	}</span>`;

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
	return (
		<SearchPageWrapper className='search-page-wrapper'>
			<Conditional if={!!filteredCollectionHits?.length}>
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
			</Conditional>

			<Conditional if={!!filteredProductHits?.length}>
				<DangerousHTML
					className={'search-count-display'}
					html={`${productsSearchResultHeading.replace(
						/\r\n/g,
						'<br>',
					)}`}
				/>
				<SearchCardGrid
					products={filteredProductHits}
					query={query}
					showCityName={!!cityCode}
				/>

				<Conditional if={showMore}>
					<ShowMoreButton onClick={onShowMoreClick}>
						{!isFetching ? (
							<ButtonSpinner size={1.875} />
						) : (
							strings.SHOW_MORE
						)}
					</ShowMoreButton>
				</Conditional>
			</Conditional>
		</SearchPageWrapper>
	);
};

export default ProductCollectionSection;
