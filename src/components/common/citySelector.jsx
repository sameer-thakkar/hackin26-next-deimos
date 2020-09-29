import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import Link from 'next/link';
import { connect } from 'react-redux';
import { List } from 'immutable';
import {
	getApiString,
	getBaseUrl,
	getQueryObject,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getCurrentCityCode,
	getCurrentPage,
} from 'Utils/stateUtils';
import DropDownSelector from './dropDownSelector';
import { PAGE_TYPE } from 'Constants/constants';
import EmbedSvg from './embedSVG';
import { strings } from 'Constants/strings';

class CitySelectorElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		cityCodes: PropTypes.instanceOf(List).isRequired,
		currentCityCode: PropTypes.string,
		currentPage: PropTypes.string,
		onCitySelected: PropTypes.func.isRequired,
		shallNotTransit: PropTypes.bool,
		location: PropTypes.object.isRequired,
	};

	onDropDownItemSelected = index => {
		const {
			cityCodes,
			onCitySelected,
			currentPage,
			shallNotTransit,
			lang: paramLang,
		} = this.props;
		const selectedCityCode = cityCodes.get(index);
		onCitySelected(selectedCityCode);
	};

	getLocationSvg = () => (
		<EmbedSvg
			path={this.feedPageSvg}
			className='location-svg'
			symbolID='location'
		/>
	);

	getSelectedIndex = () =>
		this.props.cityCodes.indexOf(this.props.currentCityCode);

	cityNameList = () =>
		this.props.cityCodes
			.map(cityCode => this.props.citiesMap.get(cityCode))
			.map(city => {
				const { cityCode, displayName, urlSlugs } = city;
				const { lang, location } = this.props;
				const { q: searchQuery } = getQueryObject(location);
				const langPrefix = lang ? `/${lang}` : '';
				const currentLang = lang ? getApiString(lang) : 'EN';

				const url = searchQuery
					? `${langPrefix}/search?q=${getWebPathString(
							searchQuery,
					  )}&c=${getWebPathString(displayName.toLowerCase())}`
					: urlSlugs.get(currentLang);

				const pagesHref = searchQuery
					? `${lang ? '/[lang]' : ''}/search`
					: `/[lang]/cities/[city]?city=${cityCode.toLowerCase()}&lang=${currentLang}`;

				return (
					<Link key={cityCode} as={url} href={pagesHref}>
						<a className='block city-dropdown-link'>
							{displayName}
						</a>
					</Link>
				);
			});

	feedPageSvg = require('Static/svg/feed-page.svg');

	render() {
		const { currentCityCode, citiesMap } = this.props;
		const cityNames = this.cityNameList();
		const mainText = currentCityCode
			? citiesMap.getIn([currentCityCode, 'displayName'])
			: strings.SEARCH_BAR.SELECT;
		return (
			<div className='city-selector-wrapper'>
				{this.getLocationSvg()}
				{cityNames.size > 0 ? (
					<DropDownSelector
						items={cityNames.toArray()}
						defaultSelectedIndex={this.getSelectedIndex()}
						className='city-selector'
						defaultText={strings.SEARCH_BAR.SELECT}
						onSelected={this.onDropDownItemSelected}
						mainText={mainText}
					/>
				) : (
					''
				)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	currentCityCode: getCurrentCityCode(state),
	currentPage: getCurrentPage(state),
});

const CitySelector = connect(mapStateToProps)(CitySelectorElements);

export default CitySelector;
