import React from 'react';
import PropTypes from 'prop-types';
import CityCard from '../mobile/cityCard';
import UrlUtils from 'Utils/urlUtils';
import HorizontalScroll from './horizontalScroll';

/**
 * city cards shown in a list
 *
 * @author sg
 */

class CityCardList extends React.Component {
	static propTypes = {
		cities: PropTypes.array.isRequired,
	};

	getCityCardList() {
		const cityCards = this.props.cities.map((city, index) => (
			<CityCard
				city={city}
				key={index}
				clickUrl={`/cities/${UrlUtils.getWebPathString(
					String(city.cityCode),
				)}`}
			/>
		));
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 2,
			itemsInView: 4,
			arrowProps: {
				scaleX: 0.22221979,
				scaleY: 0.22221979,
				translateX: -2.1387033,
				translateY: -1.8887697,
				height: 18,
				width: 18,
			},
		};
		return (
			<div className='horizontal-scroll-wrapper cities-card-scroll-wrapper'>
				<HorizontalScroll {...settings}>{cityCards}</HorizontalScroll>
			</div>
		);
	}

	render() {
		return this.getCityCardList();
	}
}

export default CityCardList;
