import React, { useRef } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import styled from 'styled-components';

import CityCardList from 'Components/common/cityCardListV2';
import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import {
	CarouselRefActions,
	LateralCarouselRef,
} from 'Components/common/lateralCarousel';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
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

const CityCarouselNavigationButtons = ({
	cityCodes,
	carouselRef,
	swiperProps,
}: {
	cityCodes: string[];
	carouselRef: LateralCarouselRef;
	swiperProps: ReturnType<typeof useSwiperArrows>;
}) => {
	return (
		<Conditional if={cityCodes.length > 6}>
			<NavigationButtons
				showLeftArrow={swiperProps.showLeftArrow}
				showRightArrow={swiperProps.showRightArrow}
				prevSlide={carouselRef.current?.prevSlide}
				nextSlide={carouselRef.current?.nextSlide}
			/>
		</Conditional>
	);
};

const CitiesPage: React.FC<CitiesPageProps> = ({ lang, helmetFunctions }) => {
	const recentSearchCarouselRef = useRef<CarouselRefActions>(null);
	const closeByCarouselRef = useRef<CarouselRefActions>(null);

	const recentSearchSwiperProps = useSwiperArrows();
	const closeBySwiperProps = useSwiperArrows();

	const closeByCityCodes = useSelector<RootStateOrAny, string[]>(state =>
		getCloseByCityCodes(state),
	);
	const showTopDestinations = closeByCityCodes && closeByCityCodes.length;
	const recentCitySearches = getRecentCitiesFromLocalStore(5)?.filter(
		(cityCode: string) => !!cityCode,
	);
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
						>
							<CityCarouselNavigationButtons
								cityCodes={recentCitySearches}
								carouselRef={recentSearchCarouselRef}
								swiperProps={recentSearchSwiperProps}
							/>
						</FeedSectionHeader>
						<CityCardList
							renderImagesInServer={true}
							preCalculatedCityCodes={recentCitySearches}
							paramLang={lang}
							citiesCarouselRef={recentSearchCarouselRef}
							onSlideChanged={
								recentSearchSwiperProps.onSlideChanged
							}
						/>
					</div>
				</Conditional>
				<Conditional if={showTopDestinations}>
					<div className='core-column-container'>
						<FeedSectionHeader
							title={strings.CITY_SEARCH_PAGE.CLOSE_CITIES}
						>
							<CityCarouselNavigationButtons
								cityCodes={closeByCityCodes}
								carouselRef={closeByCarouselRef}
								swiperProps={closeBySwiperProps}
							/>
						</FeedSectionHeader>
						<CityCardList
							renderImagesInServer={true}
							preCalculatedCityCodes={closeByCityCodes}
							paramLang={lang}
							citiesCarouselRef={closeByCarouselRef}
							onSlideChanged={closeBySwiperProps.onSlideChanged}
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
