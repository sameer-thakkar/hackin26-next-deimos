import React from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import styled from 'styled-components';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import DownloadAppSection from 'Components/desktop/downloadAppSection';

import { getRecentCitiesFromLocalStore } from 'Utils/cityUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { getCloseByCityCodes } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

/* Styled Components */
const MainContainer = styled.div`
	display: flex;
	flex-direction: column;

	.core-column-container {
		.cities-list-v2-scroll-wrapper {
			margin-top: 2rem;
			margin-bottom: 0;
		}

		.margin-to-right {
			margin: 1.2em 2.4em 1.2em 0;
		}
	}
`;

const SpaceBlock = styled.div`
	height: 2.4rem;
`;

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
};

const CitiesPage: React.FC<CitiesPageProps> = ({ lang, helmetFunctions }) => {
	const closeByCityCodes = useSelector<RootStateOrAny, string[]>(state =>
		getCloseByCityCodes(state),
	);
	const showTopDestinations = closeByCityCodes && closeByCityCodes.length;
	const recentCitySearches = getRecentCitiesFromLocalStore(5);
	const showRecentSearchesCarousel =
		recentCitySearches && recentCitySearches.length;

	return (
		<>
			<SpaceBlock />
			<MainContainer>
				<HelmetUtilities {...helmetFunctions} />
				<Conditional if={showRecentSearchesCarousel}>
					<div className='core-column-container'>
						<FeedSectionHeader
							title={strings.CITY_SEARCH_PAGE.RECENT_SEARCHES}
						/>
						<CityCardList
							renderImagesInServer={true}
							preCalculatedCityCodes={recentCitySearches}
							paramLang={lang}
						/>
					</div>
				</Conditional>
				<Conditional if={showTopDestinations}>
					<div className='core-column-container'>
						<FeedSectionHeader
							title={strings.CITY_SEARCH_PAGE.CLOSE_CITIES}
						/>
						<CityCardList
							renderImagesInServer={true}
							preCalculatedCityCodes={closeByCityCodes}
							paramLang={lang}
						/>
					</div>
				</Conditional>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.CITY_SEARCH_PAGE.ALL_LOCATION}
					/>
					<CityCardList
						renderImagesInServer={true}
						showAllCards
						showAlphabetically
						paramLang={lang}
					/>
				</div>
			</MainContainer>
			<SpaceBlock />
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<DownloadAppSection isMid={true} />
		</>
	);
};

export default CitiesPage;
