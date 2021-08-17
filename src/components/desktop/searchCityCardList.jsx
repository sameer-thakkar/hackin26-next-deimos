import React from 'react';
import PropTypes from 'prop-types';

import { getWebPathString } from 'Utils/urlUtils';
import CityCard from 'Components/common/cityCardV2';
import LateralCarousel from 'Components/common/lateralCarousel';

/*
 * city cards shown in a list
 */

class SearchCityCardList extends React.Component {
	static propTypes = {
		cities: PropTypes.array,
		query: PropTypes.string,
	};

	getCityCardList() {
		const { cities, query } = this.props;
		const cityCards = cities.map((city, index) => (
			<CityCard
				city={city}
				key={index}
				clickUrl={`/search?q=${query}&c=${getWebPathString(
					String(city.get('cityCode')),
				)}`}
				pageHref={`/search?q=${query}&c=${getWebPathString(
					String(city.get('cityCode')),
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
