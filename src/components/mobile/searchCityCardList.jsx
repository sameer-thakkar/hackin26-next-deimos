import React from 'react';
import PropTypes from 'prop-types';
import CityCard from './cityCard';
import { getWebPathString } from 'Utils/urlUtils';

/*
 * city cards shown in a list
 */

class SearchCityCardList extends React.Component {
	static propTypes = {
		cities: PropTypes.array.isRequired,
		query: PropTypes.string,
	};

	static defaultProps = {
		query: '',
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
			/>
		));
		return <div className='cities-card-wrapper'>{cityCards}</div>;
	}
	render() {
		return this.getCityCardList();
	}
}

export default SearchCityCardList;
