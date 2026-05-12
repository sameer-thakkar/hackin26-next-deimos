import React from 'react';
import dynamic from 'next/dynamic';
import { getCitiesMap, getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { searchBarOverrideStyles } from 'Containers/mobile/cityPage/styles';

import SearchBox from 'Components/common/searchBox';

import { getCityDescription, getCityImage } from 'Utils/cityUtils';

import { PAGE_TYPE, SEARCH_LOCATION } from 'Constants/constants';

const CityBannerMweb = dynamic(() =>
	import(
		/* webpackChunkName: 'CityBannerMweb' */ '@headout/espeon/components/CityBannerMweb'
	).then(mod => mod.CityBannerMweb),
);

export const BannerWrapper: React.FC = () => {
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const citiesMap = useZStore(getCitiesMap);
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
