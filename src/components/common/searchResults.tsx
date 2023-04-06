import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { getDecodedUrlSlugs } from 'Utils/gen';
import { getCitiesMap, getDiscoverableCityCodes } from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';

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
	margin: 0.8rem 2.4rem 0.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};

	@media (min-width: 768px) {
		margin: 0 1.6rem 0.4rem;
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
	citiesMap,
	isTreatment,
}: any) => {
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
						} = result;
						let { imageUrl } = result;
						let countryName,
							recentSearchDisplayName,
							recentSearchCountryName,
							recentSearchCityAndCountryName,
							recentSearchCityAs;

						if (
							isRecentSearches &&
							citiesMap &&
							Object.keys(citiesMap).length > 0
						) {
							recentSearchDisplayName =
								citiesMap?.[cityCode]?.displayName;
							recentSearchCountryName =
								citiesMap?.[cityCode]?.country?.displayName;
							recentSearchCityAs = getDecodedUrlSlugs(
								citiesMap?.[cityCode]?.urlSlugs?.[
									lang ? lang.toUpperCase() : 'EN'
								],
							);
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

						let pageLinkHref, pageLinkAs;
						switch (searchType) {
							case 'city':
								if (!imageUrl) imageUrl = result?.imageURL;
								pageLinkHref = `/[lang]/cities/[city]?city=${getWebPathString(
									displayName || recentSearchDisplayName,
								)}&lang=${lang ? lang : 'en'}`;
								pageLinkAs = isRecentSearches
									? recentSearchCityAs
									: urlSlugs &&
									  urlSlugs[
											lang ? lang.toUpperCase() : 'EN'
									  ];
								break;
							case 'collections':
								pageLinkHref = `/[lang]/collection/[id]?id=${id}&lang=${
									lang ? lang : 'en'
								}`;
								pageLinkAs = isRecentSearches
									? pageAsPath
									: urlSlug;
								break;
							case 'product':
								pageLinkHref = `/[lang]/tour/[id]?id=${id}&lang=${
									lang ? lang : 'en'
								}`;
								pageLinkAs = isRecentSearches
									? pageAsPath
									: urlSlug;
								break;
							default:
								break;
						}
						if (isNearBy) {
							if (!imageUrl) imageUrl = result?.imageURL;
							pageLinkAs = getDecodedUrlSlugs(
								citiesMap?.[cityCode]?.urlSlugs?.[
									lang ? lang.toUpperCase() : 'EN'
								],
							);
							pageLinkHref = `/[lang]/cities/[city]?city=${getWebPathString(
								displayName || recentSearchDisplayName,
							)}&lang=${lang ? lang : 'en'}`;
						}
						if (isTopCollections) {
							pageLinkHref = `/[lang]/collection/[id]?id=${id}&lang=${
								lang ? lang : 'EN'
							}`;
							pageLinkAs =
								urlSlugs && urlSlugs?.lang
									? lang.toUpperCase()
									: 'EN';
						}

						return (
							<SearchItem
								pageLinkAs={pageLinkAs}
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
								countExperiences={countExperiences}
								isTreatment={isTreatment}
							/>
						);
					})}
				</Conditional>
			</ResultsItem>
		</ResultSection>
	);
};

const mapStateToProps = (state: any) => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
});

const SearchResults = connect(mapStateToProps, null)(SearchResultsElements);

export default SearchResults;
