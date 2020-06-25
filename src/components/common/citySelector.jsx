import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import Link from 'next/link';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { getQueryObject, getWebPathString } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import DropDownSelector from './dropDownSelector';
import { PAGE_TYPES } from 'Constants/constants';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';

class CitySelectorElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		cityCodes: PropTypes.instanceOf(List).isRequired,
		currentCityCode: PropTypes.string,
		currentPage: PropTypes.string,
		onCitySelected: PropTypes.func.isRequired,
		shallNotTransit: PropTypes.bool,
		params: PropTypes.object.isRequired,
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
		if (!shallNotTransit && currentPage !== PAGE_TYPES.SEARCH_LIST) {
			const langPrefix = paramLang ? `/${paramLang}` : '';
			Router.push(
				`${langPrefix}/cities/${getWebPathString(selectedCityCode)}`,
			);
		}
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
				const { cityCode, displayName } = city;
				const { lang: paramLang, location } = this.props;
				const { q: searchQuery } = getQueryObject(location);
				const langPrefix = paramLang ? `/${paramLang}` : '';
				const url = searchQuery
					? `${langPrefix}/search?q=${getWebPathString(
							searchQuery,
					  )}&c=${getWebPathString(displayName.toLowerCase())}`
					: `${langPrefix}/cities/${getWebPathString(cityCode)}/`;
				const pagesHref = searchQuery
					? `${paramLang ? '/[lang]' : ''}/search`
					: `${paramLang ? '/[lang]' : ''}/cities/[city]`;
				return (
					<Link prefetch={false} href={pagesHref} as={url}>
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

const mapStateToProps = (state, ownProps) => ({
	citiesMap: StateUtils.getCitiesMap(state),
	cityCodes: StateUtils.getDiscoverableCityCodes(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
	currentPage: StateUtils.getCurrentPage(state),
});

const CitySelector = connect(mapStateToProps)(CitySelectorElements);

export default CitySelector;
