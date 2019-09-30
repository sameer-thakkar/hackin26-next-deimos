import React from 'react';
import PropTypes from 'prop-types';
import { browserHistory, Link, withRouter } from 'react-router';
import { connect } from 'react-redux';
import { List } from 'immutable';
import UrlUtils from 'Utils/urlUtils';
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
			params: { lang: paramLang },
		} = this.props;
		const selectedCityCode = cityCodes.get(index);
		onCitySelected(selectedCityCode);
		if (!shallNotTransit && currentPage !== PAGE_TYPES.SEARCH_LIST) {
			const langPrefix = paramLang ? `/${paramLang}` : '';
			browserHistory.push(
				`${langPrefix}/cities/${UrlUtils.getWebPathString(
					selectedCityCode,
				)}`,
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
				const {
					params: { lang: paramLang },
					location,
				} = this.props;
				const { q: searchQuery } = UrlUtils.getQueryObject(location);
				const langPrefix = paramLang ? `/${paramLang}` : '';
				const url = searchQuery
					? `${langPrefix}/search?q=${UrlUtils.getWebPathString(
							searchQuery,
					  )}&c=${UrlUtils.getWebPathString(
							displayName.toLowerCase(),
					  )}`
					: `${langPrefix}/cities/${UrlUtils.getWebPathString(
							cityCode,
					  )}`;
				return (
					<Link to={url} className='block city-dropdown-link'>
						{displayName}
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
	params: ownProps.params,
});

const CitySelector = withRouter(connect(mapStateToProps)(CitySelectorElements));

export default CitySelector;
