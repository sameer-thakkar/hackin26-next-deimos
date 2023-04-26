import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import SearchPlaceholder from 'Components/common/searchPlaceholder';

import { SearchBoxIcon } from 'Assets/svg/feedPage/SearchBoxIcon';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import { getApiString, getWebPathString } from 'Utils/urlUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE, SEARCH_LOCATION } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchInputWrapper = styled.div<{
	searchLocation: any;
	isMobile?: boolean;
}>`
	border-radius: 8px;
	background: ${colors.WHITE};
	display: flex;
	align-items: center;

	${props =>
		(props as any).searchLocation === SEARCH_LOCATION.MID
			? 'margin: 0 0.4em!important;'
			: ''}
	${props =>
		(props as any).isMobile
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

type SearchBoxElementsProps = {
	currentPage?: string;
	showSearchAsButton?: boolean;
	registerOnSubmit?: (...args: any[]) => any;
	placeholder?: string;
	hideSearchSvg?: boolean;
	cityCode?: string;
	onFocusCallback?: (...args: any[]) => any;
	query?: any;
	searchLocation?: string;
};

type SearchBoxElementsState = any;

class SearchBoxElements extends React.PureComponent<
	SearchBoxElementsProps,
	SearchBoxElementsState
> {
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
			: '';
	};

	checkEnter = (target: any) => {
		if (target.charCode === 13) {
			this.handleSearch();
		}
	};

	handleBlur = () => {
		this.setState({ isFocused: false });
	};

	handleFocus = () => {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<S... Remove this comment to see the full error message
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
		const value = (this as any).searchField.value;
		if (!value) return;
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<S... Remove this comment to see the full error message
		const { cityCode, currentPage, lang } = this.props;
		(this as any).searchField.value = '';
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
				value={(this.state as any).query || ''}
				onChange={e => {
					this.setState({ query: e.target.value });
				}}
				ref={node => {
					(this as any).searchField = node;
				}}
				placeholder={this.props.placeholder || this.getPlaceholder()}
				onKeyPress={this.checkEnter}
				onBlur={this.handleBlur}
				onFocus={this.handleFocus}
			/>
			<SearchPlaceholder itemFontLabel={TYPE_LABELS.UI_LABEL_REGULAR} />

			<Conditional if={!this.props.hideSearchSvg}>
				<div className='search-button-icon' onClick={this.handleFocus}>
					{this.getSearchSvg()}
				</div>
			</Conditional>
		</SearchInputWrapper>
	);
}

const mapStateToProps = (state: any, ownProps: any) => {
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
