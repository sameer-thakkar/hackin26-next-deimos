import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import styled from 'styled-components';
import { getApiString, getWebPathString } from 'Utils/urlUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { PAGE_TYPE, SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { trackEvent } from 'Utils/analytics';
import { SmallSearchIconSvg } from 'Assets/svg/feedPage';
import colors from 'Static/typography/colors';

const SearchInputWrapper = styled.div`
	border-radius: 4px !important;
	background: ${colors.WHITE} !important;
	border: 1px solid ${colors.GREY['E2']};
	${props =>
		props.searchLocation === SEARCH_LOCATION.MID
			? 'margin: 0 0.4em!important;'
			: ''}
	${props =>
		props.isMobile
			? `
			margin: 0 1.6em!important;
		`
			: ''}
	.search-button-icon {
		svg {
			width: 1.6em;
			height: 1.6em;
		}
	}
	input {
		&:focus {
			&::placeholder {
				color: ${colors.GREY['9F']};
			}
		}
	}
`;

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

	getSearchSvg = () => <SmallSearchIconSvg className='search-svg' />;

	getPlaceholder = () => strings.CITY_DROPDOWN.SEARCH_BAR;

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

	render = () => (
		<SearchInputWrapper
			className={`search-input-wrapper ${
				this.state.isFocused ? 'focused' : ''
			}`}
			isMobile={!PlatformUtils.isDesktop()}
			searchLocation={this.props.searchLocation}
		>
			<div className='search-button-icon' onClick={this.handleSearch}>
				{this.getSearchSvg()}
			</div>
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
		</SearchInputWrapper>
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
		currentPage: ownProps.currentPage || getCurrentPage(state),
	};
};

const SearchBox = connect(mapStateToProps)(SearchBoxElements);

export default SearchBox;
