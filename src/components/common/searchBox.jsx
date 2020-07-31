import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import { getApiString, getWebPathString } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { PAGE_TYPE, SEARCH_EVENT } from 'Constants/constants';
import { strings } from 'Constants/strings';
import EmbedSvg from './embedSVG';
import { trackEvent } from 'Utils/analytics';
import { getQueryStringFromObject } from 'Utils/bookingFlowUtils';

class SearchBoxElements extends React.PureComponent {
	static propTypes = {
		currentPage: PropTypes.string,
		showSearchAsButton: PropTypes.bool,
		registerOnSubmit: PropTypes.func,
		placeholder: PropTypes.string,
		hideSearchSvg: PropTypes.bool,
		cityCode: PropTypes.string,
		onFocusCallback: PropTypes.func,
		query: PropTypes.object,
		searchLocation: PropTypes.string,
	};

	state = {
		isFocused: false,
	};

	componentDidMount() {
		const { registerOnSubmit, currentPage, query } = this.props;
		if (registerOnSubmit) {
			registerOnSubmit(this.handleSearch);
		}
		if (currentPage === PAGE_TYPE.SEARCH && !query) {
			this.searchField.focus();
		}
	}

	getSearchSvg = () => (
		<EmbedSvg
			path={this.svg}
			className='search-svg'
			symbolID='search-icon'
		/>
	);

	getPlaceholder = () => {
		const { placeholder, query } = this.props; // Fix Me
		// if (query) return query;
		// if (placeholder) return placeholder;
		return strings.SEARCH_BAR.PLACEHOLDER;
	};

	checkEnter = target => {
		if (target.charCode === 13) {
			this.handleSearch();
		}
	};

	handleBlur = () => {
		this.setState({ isFocused: false });
	};

	handleFocus = () => {
		const { onFocusCallback, searchLocation } = this.props;
		this.setState({ isFocused: true });
		if (searchLocation) {
			trackEvent({
				eventName: SEARCH_EVENT.SEARCH_INITIATED,
				searchLocation,
			});
		}
		if (onFocusCallback) {
			onFocusCallback();
		}
	};

	handleSearch = () => {
		const value = this.searchField.value;
		if (!value) return;
		const { cityCode, currentPage } = this.props;
		this.searchField.value = '';
		if (currentPage !== PAGE_TYPE.SEARCH_LIST) {
			Router.push(
				{
					pathname: '/search',
					query: {
						c: getWebPathString(String(cityCode)),
						q: value,
					},
				},
				{
					pathname: '/search',
					query: {
						c: getWebPathString(String(cityCode)),
						q: value,
					},
				},
			);
		}
		Router.replace(
			{
				pathname: '/search',
				query: {
					c: getWebPathString(String(cityCode)),
					q: value,
				},
			},
			{
				pathname: '/search',
				query: {
					c: getWebPathString(String(cityCode)),
					q: value,
				},
			},
		);
	};

	svg = require('Static/svg/feed-page.svg');

	render = () => (
		<div
			className={`search-input-wrapper ${
				this.state.isFocused ? 'focused' : ''
			}`}
		>
			<input
				type='text'
				value={this.state.query || ''}
				onChange={e => {
					this.setState({ query: e.target.value });
				}}
				ref={node => {
					this.searchField = node;
				}}
				placeholder={this.getPlaceholder()}
				onKeyPress={this.checkEnter}
				onBlur={this.handleBlur}
				onFocus={this.handleFocus}
			/>
			{this.props.showSearchAsButton ||
			this.props.hideSearchSvg ? null : (
				<div onClick={this.handleSearch}>{this.getSearchSvg()}</div>
			)}
			{this.props.showSearchAsButton ? (
				<div className='search-button' onClick={this.handleSearch}>
					{this.getSearchSvg()}
				</div>
			) : null}
		</div>
	);
}

const mapStateToProps = (state, ownProps) => {
	const query = ownProps.query;
	const cityCode = getApiString(
		state.getIn(['city', 'currentCityCode']) || '',
	);
	return {
		cityCode,
		query,
		currentPage: ownProps.currentPage || StateUtils.getCurrentPage(state),
	};
};

const SearchBox = connect(mapStateToProps)(SearchBoxElements);

export default SearchBox;
