import React from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { searchBarOverrideStyles } from 'Containers/mobile/cityPage/styles';

import SearchBox from 'Components/common/searchBox';

import { getCityDescription, getCityImage } from 'Utils/cityUtils';
import { getCitiesMap, getCurrentCityCode } from 'Utils/stateUtils';

import { PAGE_TYPE, SEARCH_LOCATION } from 'Constants/constants';

const CityBannerMweb = dynamic(
	/* webpackChunkName: 'CityBannerMweb' */
	() =>
		import('@headout/espeon/components/CityBannerMweb').then(
			mod => mod.CityBannerMweb,
		),
);

export const BannerWrapper: React.FC = () => {
	const currentCityCode = useSelector(getCurrentCityCode);
	const citiesMap = useSelector(getCitiesMap);
	const bannerUrl = getCityImage(citiesMap, currentCityCode);
	const bannerSubtext = getCityDescription(citiesMap, currentCityCode);
	const cityDisplayName = citiesMap?.[currentCityCode]?.displayName;
	return (
		<>
			<CityBannerMweb
				bannerUrl={bannerUrl}
				labels={{
					cityName: cityDisplayName,
					bannerSubtext: bannerSubtext || '',
				}}
			/>
			<SearchBox
				currentPage={PAGE_TYPE.CITY}
				searchLocation={SEARCH_LOCATION.MID}
				transparentSearchButton
				fullWidth
				className={searchBarOverrideStyles}
			/>
		</>
	);
};
