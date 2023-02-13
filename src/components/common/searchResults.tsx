/* Node Dependencies */
import { connect } from 'react-redux';
import styled from 'styled-components';
import classNames from 'classnames';
import Link from 'next/link';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { getWebPathString } from 'Utils/urlUtils';
import { truncateToWord } from 'Utils/stringUtils';
import {
	getCitiesMap,
	getCloseByCityCodes,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentPage,
	getDiscoverableCityCodes,
	getUser,
} from 'Utils/stateUtils';

/* Components/Containers */
import Image from 'Components/common/image';
import Conditional from './conditional';

/* Constants */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

/* Assets */
import { TicketSvg } from 'Assets/svg/checkout';
import { CollectionsSvg, LocationSvg } from 'Assets/svg/feedPage';
import { useState } from 'react';
import PlatformUtils from 'Utils/platformUtils';

/* Styled Components */
const ResultSection = styled.div`
	display: flex;
	flex-direction: column;
`;

const ResultsItem = styled.div`
	display: flex;
	flex-direction: column;
`;

const ResultSectionHeading = styled.div`
	color: ${colors.GREY['66']};
	margin: 0.8rem 2.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	@media (min-width: 768px) {
		margin: 0.6666666667rem 1.3333333333rem;
	}
`;

const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	img {
		border-radius: 0.4em;
		max-width: fit-content;
	}

	&.city-link-desktop {
		padding: 0.8rem 1.6rem;
		font-size: 1rem;

		&:hover,
		&.hovered {
			background: ${colors.GREY['F8']};
		}
	}

	&.city-link {
		padding: 1rem 2.4rem;
		font-size: 1rem;
	}

	.icon-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 4.4rem;
		min-width: 4.4rem;
		height: 4.4rem;
		border: 1px solid ${colors.GREY.E2};
		background-color: ${colors.GREY.F8};
		border-radius: 0.4rem;

		svg {
			width: 1.8rem;
			height: 1.8rem;
		}
	}

	.city-description {
		display: flex;
		flex-direction: column;
		justify-content: center;
		margin-left: 1.2em;
		font-size: 1rem;

		.city-name {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.country-name {
			margin-top: 0.2rem;

			color: ${colors.GREY['88']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}

	.search-item-container {
		display: flex;
		font-size: 1rem;
		margin-left: 1.2em;
		justify-content: center;
		align-items: center;

		.input-text {
			font-size: 1.4em;
			font-family: ${fonts.HALYARD.DISPLAY};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['44']};
			line-height: 1.2857142857em;
		}

		.search-text {
			color: ${colors.GREY['88']};
			margin-right: 0.4em;
		}
	}
`;

const FallbackIcons = {
	city: <LocationSvg />,
	collections: <CollectionsSvg />,
	product: <TicketSvg />,
	default: <LocationSvg />,
};
const isMobile = !PlatformUtils.isDesktop();

function SearchResultsElements({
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
}) {
	const resultSectionClassName = classNames({
		'nearby-cities-section': isNearBy,
		'search-result-section': isSearchResults,
		'top-collection-section': isTopCollections,
	});

	if (!results) return null;

	const onSearchItemClick = ({ rank, searchType }) => {
		handleResultsClick({
			rank,
			searchType,
			resultTitle: title,
		});
	};

	return (
		<ResultSection className={resultSectionClassName}>
			<Conditional if={title}>
				<ResultSectionHeading className='result-section-heading'>
					{title}
				</ResultSectionHeading>
			</Conditional>
			<ResultsItem data-qa-marker='results-item'>
				{results.length !== 0 &&
					results.map((result, index) => {
						if (index >= numberOfResults) return;
						if (!result) return;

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
						} = result;
						let { imageUrl } = result;
						let countryName;
						let recentSearchDisplayName;
						let recentSearchCountryName;
						let recentSearchCityAndCountryName;
						let recentSearchCityAs;
						if (
							isRecentSearches &&
							citiesMap &&
							Object.keys(citiesMap).length > 0
						) {
							recentSearchDisplayName =
								citiesMap?.[cityCode]?.displayName;
							recentSearchCountryName =
								citiesMap?.[cityCode]?.country?.displayName;
							recentSearchCityAs =
								citiesMap?.[cityCode]?.urlSlugs?.[
									lang ? lang.toUpperCase() : 'EN'
								];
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
						let pageLinkAs;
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
							pageLinkAs = citiesMap?.[cityCode]?.urlSlugs?.lang
								? lang.toUpperCase()
								: 'EN';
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
							/>
						);
					})}
			</ResultsItem>
		</ResultSection>
	);
}

const SearchItem = ({
	pageLinkAs,
	pageLinkHref,
	recentSearchDisplayName,
	countryAndCityDescription,
	countryName,
	recentSearchCityAndCountryName,
	displayName,
	name,
	searchType,
	imageUrl,
	rank,
	onSearchItemClick,
}) => {
	const cityLinkClasses = classNames({
		'city-link': isMobile,
		'city-link-desktop': !isMobile,
	});
	return (
		<Link as={pageLinkAs} href={pageLinkHref} passHref>
			<SearchResultLinks
				className={cityLinkClasses}
				onClick={() => onSearchItemClick({ rank, searchType })}
			>
				<div className={'icon-container'}>
					<SearchItemImage
						imageUrl={imageUrl}
						alt={displayName || name}
						searchType={searchType}
					/>
				</div>
				<div className='city-description'>
					<h2 className='city-name'>
						{`${truncateToWord(
							displayName || name || recentSearchDisplayName,
							75,
						)}`}
					</h2>
					<h2 className='country-name'>
						{countryAndCityDescription ||
							countryName ||
							recentSearchCityAndCountryName}
					</h2>
				</div>
			</SearchResultLinks>
		</Link>
	);
};

const SearchItemImage = ({ imageUrl, alt, searchType }) => {
	const [error, setError] = useState(false);
	const handleImageError = () => {
		setError(true);
	};
	const isFallback = imageUrl?.includes('/fallback/');
	if (imageUrl && !error && !isFallback) {
		return (
			<Image
				className='city-image'
				src={imageUrl}
				width={44}
				height={44}
				alt={alt}
				onError={handleImageError}
				priority
			/>
		);
	} else {
		return FallbackIcons[searchType] || FallbackIcons['default'];
	}
};

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	currentCityCode: getCurrentCityCode(state),
	closeByCityCodes: getCloseByCityCodes(state),
	currentCity: getCurrentCity(state),
	currentPage: getCurrentPage(state),
	user: getUser(state),
});
const SearchResults = connect(mapStateToProps)(SearchResultsElements);

export default SearchResults;
