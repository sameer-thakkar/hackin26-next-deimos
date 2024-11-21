import type { TLanguage } from 'app/src/api/language';
import classNames from 'classnames';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { languageAtom } from 'State/atoms/language';

import SearchItem from '../searchItem';

import { resultItem, resultSection, resultSectionHeading } from './styles';

type TProps = {
	title: string;
	results: any;
	numberOfResults: number;
	isNearBy?: boolean;
	isSearchResults?: boolean;
	isRecentSearches?: boolean;
	isTopCollections?: boolean;
	handleResultsClick: any;
};

const SearchResults = ({
	title,
	results,
	numberOfResults,
	isNearBy,
	isSearchResults,
	isRecentSearches,
	isTopCollections,
	handleResultsClick,
}: TProps) => {
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;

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
		<div className={cx(resultSection, resultSectionClassName)}>
			<Conditional if={title}>
				<div className={resultSectionHeading}>{title}</div>
			</Conditional>
			<div className={resultItem} data-qa-marker='results-item'>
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
								countExperiences={experiencesCount}
							/>
						);
					})}
				</Conditional>
			</div>
		</div>
	);
};

export default SearchResults;
