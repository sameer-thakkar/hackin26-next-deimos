import { connect } from 'react-redux';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { getCurrentLanguageCode } from 'Utils/stateUtils';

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
}) => {
	const onSearchItemClick = ({ rank, searchType }: any) => {
		handleResultsClick({
			rank,
			searchType,
			resultTitle: title,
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
							countExperiences, // only valid for collections
							experiencesCount, // only valid for collections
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
									: urlSlug ??
									  (urlSlugs &&
											urlSlugs[
												lang ? lang.toUpperCase() : 'EN'
											]);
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
							default:
								break;
						}
						if (isNearBy) {
							if (!imageUrl) imageUrl = result?.imageURL;
							pageLinkHref =
								urlSlug ??
								urlSlugs?.[lang?.toUpperCase() || 'EN'];
						}
						if (isTopCollections) {
							pageLinkHref =
								urlSlugs &&
								urlSlugs?.[lang?.toUpperCase() || 'EN'];
						}

						return (
							<SearchItem
								pageLinkHref={pageLinkHref}
								key={`${searchType}_${
									displayName || name || ''
								}_${id || cityCode}`}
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
								onSearchItemClick={onSearchItemClick}
								countExperiences={
									countExperiences ?? experiencesCount
								}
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

const SearchResults = connect(mapStateToProps, null)(SearchResultsElements);

export default SearchResults;
