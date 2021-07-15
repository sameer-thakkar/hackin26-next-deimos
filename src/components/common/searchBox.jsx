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
import { SmallSearchIconSvg } from 'Assets/svg/feedPage';

/* Constants */
import { PAGE_TYPE, SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const SearchInputWrapper = styled.div`
	border-radius: 8px;
	background: ${colors.WHITE};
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
		&::placeholder {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			color: ${colors.GREY['9F']};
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
		const { registerOnSubmit } = this.props;
		if (registerOnSubmit) {
			registerOnSubmit(this.handleSearch);
		}
	}

	getSearchSvg = () => <SmallSearchIconSvg className='search-svg' />;

	getPlaceholder = () => strings.CITY_SEARCH_PAGE.HEADING;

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
			Router.push(
				`${lang ? '/[lang]' : ''}/search`,
				`${lang ? `/${lang}` : ''}/search`,
			);
		}
		if (searchLocation) {
			trackEvent({
				eventName: SEARCH_EVENT.SEARCH_INITIATED,
				searchLocation,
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
		}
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
	};

	render = () => (
		<SearchInputWrapper
			className={`search-input-wrapper ${
				this.state.isFocused ? 'focused' : ''
			}`}
			isMobile={!PlatformUtils.isDesktop()}
			searchLocation={this.props.searchLocation}
		>
			<Conditional if={!this.props.hideSearchSvg}>
				<div className='search-button-icon'>{this.getSearchSvg()}</div>
			</Conditional>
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
		</SearchInputWrapper>
	);
}

const mapStateToProps = (state, ownProps) => {
	const query = ownProps.query;
	const lang = ownProps.router.query.lang;
	const cityCode = getApiString(
		state.getIn(['city', 'currentCityCode']) || '',
	);
	return {
		lang,
		cityCode,
		query,
		currentPage: ownProps.currentPage || getCurrentPage(state),
	};
};

const SearchBox = connect(mapStateToProps)(SearchBoxElements);

export default withRouter(SearchBox);
