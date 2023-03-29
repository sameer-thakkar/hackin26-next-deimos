/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import Conditional from 'Components/common/conditional';

/* Utilities */
import { getApiString, getWebPathString } from 'Utils/urlUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { trackEvent } from 'Utils/analytics';

/* Constants */
import {
	PAGE_TYPE,
	SEARCH_LOCATION,
	SEARCH_PLACEHOLDER_CONTROL,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SearchBoxIcon } from 'Assets/svg/feedPage/SearchBoxIcon';

const SearchInputWrapper = styled.div`
	border-radius: 8px;
	background: ${colors.WHITE};
	display: flex;
	align-items: center;

	${props =>
		props.searchLocation === SEARCH_LOCATION.MID
			? 'margin: 0 0.4em!important;'
			: ''}
	${props =>
		props.isMobile
			? `
			margin: 0 4em!important;
		`
			: ''}

	&.search-input-wrapper {
		position: relative;
		z-index: 1;
		height: 5.2em;
		overflow: hidden;
		top: -2em;
		white-space: nowrap;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
		display: flex;
		padding: 4px;

		input {
			color: ${colors.GREY_DS.G4a};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			margin: 1.2rem 0.8571428571em;
			border: 0;
			display: inline-block;
			width: 100%;
			outline: none;
		}
	}

	.search-button-icon {
		background: ${colors.PURPS};
		padding: 1.2rem;
		border-radius: 0.8rem;
		width: 4.4rem;
		height: 4.4rem;
	}

	input {
		&::placeholder {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			color: ${colors.GREY['9F']};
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
		const { registerOnSubmit } = this.props;
		if (registerOnSubmit) {
			registerOnSubmit(this.handleSearch);
		}
	}

	getSearchSvg = () => <SearchBoxIcon className='search-svg' />;

	getPlaceholder = () => {
		const { currentPage } = this.props;
		return currentPage === PAGE_TYPE.SEARCH
			? strings.CITY_SEARCH_PAGE.HEADING_MOBILE
			: SEARCH_PLACEHOLDER_CONTROL;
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
		const { searchLocation, lang } = this.props;
		this.setState({ isFocused: true });
		if (searchLocation === SEARCH_LOCATION.MID) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
				Placement: searchLocation,
			});
			Router.push(
				`${lang ? '/[lang]' : ''}/search`,
				`${lang ? `/${lang}` : ''}/search`,
			);
			return;
		}
		if (searchLocation) {
			//search results page - search box - mWeb only
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEARCH.STARTED,
				[ANALYTICS_PROPERTIES.INITIAL_STATE]: null,
			});
		}
	};

	handleSearch = () => {
		const value = this.searchField.value;
		if (!value) return;
		const { cityCode, currentPage, lang } = this.props;
		this.searchField.value = '';
		if (currentPage !== PAGE_TYPE.SEARCH_LIST) {
			Router.push(
				{
					pathname: `${lang ? `/[lang]` : ''}/search`,
					query: {
						c: getWebPathString(String(cityCode)),
						q: value,
						lang,
					},
				},
				{
					pathname: `${lang ? `/${lang}` : ''}/search`,
					query: {
						c: getWebPathString(String(cityCode)),
						q: value,
						lang,
					},
				},
			);
		} else {
			Router.replace(
				{
					pathname: `${lang ? `/[lang]` : ''}/search`,
					query: {
						c: getWebPathString(String(cityCode)),
						q: value,
						lang,
					},
				},
				{
					pathname: `${lang ? `/${lang}` : ''}/search`,
					query: {
						c: getWebPathString(String(cityCode)),
						q: value,
						lang,
					},
				},
			);
		}
	};

	render = () => (
		<SearchInputWrapper
			className={`search-input-wrapper ${
				this.state.isFocused ? 'focused' : ''
			}`}
			isMobile={!PlatformUtils.isDesktop()}
			searchLocation={this.props.searchLocation}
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
				placeholder={this.props.placeholder || this.getPlaceholder()}
				onKeyPress={this.checkEnter}
				onBlur={this.handleBlur}
				onFocus={this.handleFocus}
			/>
			<Conditional if={!this.props.hideSearchSvg}>
				<div className='search-button-icon' onClick={this.handleFocus}>
					{this.getSearchSvg()}
				</div>
			</Conditional>
		</SearchInputWrapper>
	);
}

const mapStateToProps = (state, ownProps) => {
	const query = ownProps.query;
	const lang = ownProps.router.query.lang;
	const cityCode = getApiString(state?.city?.currentCityCode || '');
	return {
		lang,
		cityCode,
		query,
		currentPage: ownProps.currentPage || getCurrentPage(state),
	};
};

const SearchBox = connect(mapStateToProps)(SearchBoxElements);

export default withRouter(SearchBox);
