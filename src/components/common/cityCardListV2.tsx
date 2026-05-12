import { type ReactNode, type RefObject, useMemo } from 'react';
import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { shallow } from 'zustand/shallow';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getRankedCitiesByKey,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	Swiper,
	type TSwiperProps,
	type TSwiperRefActions,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';
import { css, cx } from '@headout/pixie/css';

import RenderOneOf from 'Components/common/renderOneOf';

import { getCityUrl } from 'Utils/cityUtils';
import { sortObjectAlphabetically } from 'Utils/gen';

import { HOME_PAGE } from 'Constants/analytics';
import {
	DEFAULT_LANG,
	NEAR_BY_CITIES_COUNT,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';

import CityCard from './cityCardV2';

const CitiesCardListWrapper = styled.div`
	.arrow-button-wrapper {
		top: 6.75rem;
	}
`;

const AllCardsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	width: 78.125rem;
`;

const cityCardListWrapperStyles = css({
	width: '[76.5rem]',
	marginLeft: '[-0.75rem]',
});

type CityCardListElementsProps = {
	paramLang?: string;
	citiesCarouselRef?: RefObject<TSwiperRefActions>;
	onSlideChanged?: (props: TSwiperSlideChangedCbProps) => void;
	ariaLabel?: string;
	preCalculatedCityCodes?: string[];
	showAllCards?: boolean;
	showAlphabetically?: boolean;
	isHomePage?: boolean;
	isNearByCitiesSection?: boolean;
	renderImagesInServer?: boolean;
};

const CityCardListElements = ({
	paramLang,
	preCalculatedCityCodes,
	showAllCards = false,
	showAlphabetically,
	isHomePage,
	isNearByCitiesSection,
	renderImagesInServer,
	citiesCarouselRef,
	onSlideChanged,
	ariaLabel,
}: CityCardListElementsProps) => {
	const { citiesMap, discoverableCityCodes, topDestinationCityCodes } =
		useZStore(
			state => ({
				citiesMap: getCitiesMap(state),
				discoverableCityCodes: getDiscoverableCityCodes(state),
				topDestinationCityCodes: getRankedCitiesByKey(
					state,
					CITY_SORT_TYPE.TOP,
				),
			}),
			shallow,
		);

	const cityCodesToShow = useMemo(() => {
		const discoverableCodes = discoverableCityCodes || [];
		const homePageCodes =
			topDestinationCityCodes?.length > 0
				? topDestinationCityCodes
				: discoverableCodes;
		if (preCalculatedCityCodes?.length) {
			return preCalculatedCityCodes;
		}
		if (isHomePage) {
			return homePageCodes;
		}
		if (showAlphabetically) {
			return sortObjectAlphabetically(discoverableCodes) as string[];
		}
		return discoverableCodes;
	}, [
		discoverableCityCodes,
		isHomePage,
		preCalculatedCityCodes,
		showAlphabetically,
		topDestinationCityCodes,
	]);

	const filteredCityCodes = useMemo(() => {
		if (isHomePage) {
			return cityCodesToShow.slice(0, TOP_DESTINATIONS_COUNT);
		}
		if (isNearByCitiesSection) {
			return cityCodesToShow.slice(0, NEAR_BY_CITIES_COUNT);
		}
		return cityCodesToShow;
	}, [cityCodesToShow, isHomePage, isNearByCitiesSection]);

	const cityCards: ReactNode[] = filteredCityCodes
		.map((cityCode: string) => citiesMap?.[cityCode])
		.filter(Boolean)
		.map((city: any, index: number) => (
			<CityCard
				city={city}
				ranking={index + 1}
				key={city.cityCode || index}
				{...(isHomePage && {
					sectionName: HOME_PAGE.TOP_DESTINATIONS,
				})}
				pageHref={getCityUrl({
					city,
					paramLang: paramLang || DEFAULT_LANG,
				})}
				renderImageInServer={renderImagesInServer}
				className={showAllCards ? 'margin-to-right' : ''}
			/>
		));

	const isCardsArrowsRequired = filteredCityCodes.length > 6;
	const hideArrows = !!citiesCarouselRef && !!onSlideChanged;

	const swiperSettings: Omit<TSwiperProps, 'children'> = {
		slidesToShow: 6,
		slidesToScrollBy: 6,
		swiperRef: citiesCarouselRef,
		nextPrevControls: hideArrows ? 'hide' : 'show',
		onSlideChanged,
		ariaLabel,
		slideFocusable: false,
	};

	return (
		<CitiesCardListWrapper
			className={cx(
				cityCardListWrapperStyles,
				'horizontal-scroll-wrapper',
				'cities-list-v2-scroll-wrapper',
				isCardsArrowsRequired ? '' : 'no-arrow-button-city-search',
			)}
		>
			<RenderOneOf
				positionalConditions={[!showAllCards, Boolean(showAllCards)]}
			>
				<Swiper {...swiperSettings}>{cityCards}</Swiper>
				<AllCardsContainer>{cityCards}</AllCardsContainer>
			</RenderOneOf>
		</CitiesCardListWrapper>
	);
};

export default CityCardListElements;
