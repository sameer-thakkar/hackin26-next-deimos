import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import {
	COLLECTION_PAGE_PRODUCT_CARD_COUNT,
	DISABLE_SELECT_PAGE_COLLECTIONS,
	ENTERTAINMENT_COLLECTION_IDS,
	SEARCH_ENTITY_TYPE,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import SearchItem from './searchItem';

/* Styled Components */
const ResultSection = styled.div`
	display: flex;
	flex-direction: column;
`;

const ResultsItem = styled.div`
	display: flex;
	flex-direction: column;
`;

export const ResultSectionHeading = styled.div`
	color: ${colors.GREY['66']};
	margin: 0.5rem 1.5rem 0.25rem;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};

	@media (min-width: 768px) {
		margin: 0 1rem 0.25rem;
	}
`;

const SearchResultsElements = ({
	title,
	results,
	numberOfResults,
	isNearBy,
	isSearchResults,
	isRecentSearches,
	isTopCollections,
	handleResultsClick,
	lang,
	optionIdPrefix,
}: {
	title: string;
	results: any;
	numberOfResults: number;
	isNearBy?: boolean;
	isSearchResults?: boolean;
	isRecentSearches?: boolean;
	isTopCollections?: boolean;
	handleResultsClick: any;
	lang?: string;
	optionIdPrefix?: string;
}) => {
	const onSearchItemClick = ({ rank, searchType, entityId }: any) => {
		handleResultsClick({
			rank,
			searchType,
			resultTitle: title,
			entityId,
		});
	};

	if (!results?.length) return null;

	const resultSectionClassName = classNames({
		'nearby-cities-section': isNearBy,
		'search-result-section': isSearchResults,
		'top-collection-section': isTopCollections,
	});

	return (
		<ResultSection className={resultSectionClassName}>
			<Conditional if={title}>
				<ResultSectionHeading className='result-section-heading'>
					{title}
				</ResultSectionHeading>
			</Conditional>
			<ResultsItem data-qa-marker='results-item'>
				<Conditional if={results.length}>
					{results.map((result: any, index: any) => {
						if (index >= numberOfResults || !result) return;

						const {
							code,
							cityCode,
							displayName,
							name,
							pageAsPath,
							countryAndCityDescription,
							searchType,
							country,
							id,
							urlSlugs,
							urlSlug,
							experiencesCount, // collections, categories, subcategories
						} = result;
						let { imageUrl } = result;
						let countryName,
							recentSearchDisplayName,
							recentSearchCountryName,
							recentSearchCityAndCountryName,
							recentSearchCityAs;

						if (isRecentSearches) {
							const {
								cityDisplayName,
								countryDisplayName,
								cityPagePath,
							} = result;
							recentSearchDisplayName = cityDisplayName;
							recentSearchCountryName = countryDisplayName;
							recentSearchCityAs = cityPagePath;
							if (searchType === 'city') {
								recentSearchCityAndCountryName =
									recentSearchCountryName;
							} else {
								recentSearchCityAndCountryName = `${recentSearchDisplayName}, ${recentSearchCountryName}`;
							}
						}
						if (!countryAndCityDescription && country) {
							const { displayName } = country;
							countryName = displayName;
						}

						let pageLinkHref;
						switch (searchType) {
							case 'city':
								if (!imageUrl) imageUrl = result?.imageURL;
								pageLinkHref = isRecentSearches
									? recentSearchCityAs
									: (urlSlugs &&
											urlSlugs[
												lang ? lang.toUpperCase() : 'EN'
											]) ??
									  urlSlug;
								break;
							case 'collections':
								pageLinkHref = isRecentSearches
									? pageAsPath
									: urlSlug;
								break;
							case 'product':
								pageLinkHref = isRecentSearches
									? pageAsPath
									: urlSlug;
								break;
							case 'category':
							case 'subcategory':
								pageLinkHref = urlSlug;
								break;
							default:
								break;
						}
						if (isNearBy) {
							if (!imageUrl) imageUrl = result?.imageURL;
							pageLinkHref =
								urlSlugs?.[lang?.toUpperCase() || 'EN'] ??
								urlSlug;
						}
						if (isTopCollections) {
							pageLinkHref =
								urlSlugs &&
								urlSlugs?.[lang?.toUpperCase() || 'EN'];
						}

						const isCollection =
							searchType === SEARCH_ENTITY_TYPE.COLLECTION;
						const exceedsCardLimit =
							experiencesCount >
							COLLECTION_PAGE_PRODUCT_CARD_COUNT;
						const collectionId = Number(id);
						const isSelectPageEnabled =
							!DISABLE_SELECT_PAGE_COLLECTIONS.includes(
								collectionId,
							);
						const isNotEntertainmentCollection =
							!ENTERTAINMENT_COLLECTION_IDS.includes(
								collectionId,
							);
						const shouldCapExperienceCount =
							isCollection &&
							exceedsCardLimit &&
							isSelectPageEnabled &&
							isNotEntertainmentCollection;
						const countExperiencesValue = shouldCapExperienceCount
							? COLLECTION_PAGE_PRODUCT_CARD_COUNT
							: experiencesCount;

						return (
							<SearchItem
								pageLinkHref={pageLinkHref}
								key={`${searchType}_${
									displayName || name || ''
								}_${id ?? code ?? cityCode}`}
								recentSearchDisplayName={
									recentSearchDisplayName
								}
								countryAndCityDescription={
									countryAndCityDescription
								}
								countryName={countryName}
								recentSearchCityAndCountryName={
									recentSearchCityAndCountryName
								}
								searchType={searchType}
								imageUrl={imageUrl}
								displayName={displayName}
								name={name}
								rank={index + 1}
								entityId={id ?? code ?? cityCode}
								onSearchItemClick={onSearchItemClick}
								countExperiences={countExperiencesValue}
								{...(optionIdPrefix && {
									optionId: `${optionIdPrefix}-${searchType}-${
										id ?? code ?? cityCode
									}`,
								})}
							/>
						);
					})}
				</Conditional>
			</ResultsItem>
		</ResultSection>
	);
};

const mapStateToProps = (state: any) => ({
	lang: getCurrentLanguageCode(state),
});

const SearchResults = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <SearchResultsElements {...ownProps} {...stateProps} />;
};

export default SearchResults;
