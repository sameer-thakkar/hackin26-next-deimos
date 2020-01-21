import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory } from 'react-router';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { PAGE_TYPES, SEARCH_EVENT } from 'Constants/constants';
import { strings } from 'Constants/strings';
import EmbedSvg from '../core/common/embedSVG';
import Analytics from 'Utils/analytics';

class SearchBoxElements extends React.PureComponent {
	static propTypes = {
		currentPage: PropTypes.string,
		showSearchAsButton: PropTypes.bool,
		registerOnSubmit: PropTypes.func,
		placeholder: PropTypes.string,
		hideSearchSvg: PropTypes.bool,
		cityCode: PropTypes.string,
		onFocusCallback: PropTypes.func,
		query: PropTypes.string,
		searchLocation: PropTypes.string,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {
			isFocused: false,
		};
	}

	componentDidMount() {
		const { registerOnSubmit, currentPage, query } = this.props;
		if (registerOnSubmit) {
			registerOnSubmit(this.handleSearch);
		}
		if (currentPage === PAGE_TYPES.SEARCH_LIST && !query) {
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
			Analytics.trackEvent({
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
		const city = cityCode
			? `&c=${UrlUtils.getWebPathString(String(cityCode))}`
			: '';
		if (currentPage !== PAGE_TYPES.SEARCH_LIST) {
			browserHistory.push(`/search?q=${value}${city}`);
		}
		browserHistory.replace(`/search?q=${value}${city}`);
	};

	svg = require('../../../static/svg/feed-page.svg');

	render = () => (
		<div
			className={`search-input-wrapper ${
				this.state.isFocused ? 'focused' : ''
			}`}
		>
			<input
				type='text'
				value={this.state.query || ''} //FIX Me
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
	const location = ownProps.location;
	const query = ownProps.query;
	const cityCode = UrlUtils.getApiString(
		state.getIn(['city', 'currentCityCode']) || '',
	);
	return {
		cityCode,
		query,
		currentPage: ownProps.currentPage || StateUtils.getCurrentPage(state),
	};
};

const SearchBox = (connect(mapStateToProps)(SearchBoxElements));

export default SearchBox;
