import React from 'react';

import { getWebPathString } from 'Utils/urlUtils';

import CityCard from './cityCard';

type OwnProps = {
    cities?: any[];
    query?: string;
};

type Props = OwnProps & typeof SearchCityCardList.defaultProps;

/*
 * city cards shown in a list
 */

class SearchCityCardList extends React.Component<Props> {

	static defaultProps = {
		query: '',
	};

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
			/>
		));
		return <div className='cities-card-wrapper'>{cityCards}</div>;
	}
	render() {
		return this.getCityCardList();
	}
}

export default SearchCityCardList;
