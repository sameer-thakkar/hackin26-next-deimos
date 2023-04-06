import React from 'react';

import CityCard from 'Components/common/cityCardV2';
import LateralCarousel from 'Components/common/lateralCarousel';

import { getWebPathString } from 'Utils/urlUtils';

type Props = {
    cities?: any[];
    query?: string;
};

/*
 * city cards shown in a list
 */

class SearchCityCardList extends React.Component<Props> {

	getCityCardList() {
		const { cities, query } = this.props;
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		const cityCards = cities.map((city, index) => (
			<CityCard
				city={city}
				key={index}
				clickUrl={`/search?q=${query}&c=${getWebPathString(
					String(city?.cityCode),
				)}`}
				pageHref={`/search?q=${query}&c=${getWebPathString(
					String(city?.cityCode),
				)}`}
			/>
		));
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 3,
			elementsToShow: 4,
		};
		return (
			<div className='horizontal-scroll-wrapper cities-list-v2-scroll-wrapper'>
				<LateralCarousel {...settings}>{cityCards}</LateralCarousel>
			</div>
		);
	}

	render() {
		return this.getCityCardList();
	}
}

export default SearchCityCardList;
