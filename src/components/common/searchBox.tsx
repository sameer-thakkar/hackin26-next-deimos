import React, {
	ChangeEvent,
	MutableRefObject,
	useEffect,
	useRef,
	useState,
} from 'react';
import { connect, useDispatch } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import SearchPlaceholder from 'Components/common/searchPlaceholder';

import { SearchBoxIcon } from 'Assets/svg/feedPage/SearchBoxIcon';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { searchInputFocusHandler } from 'Utils/searchUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import { getApiString, getWebPathString } from 'Utils/urlUtils';

import { setActiveModal } from 'Actions/app';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	DOCUMENT_READY_STATES,
	PAGE_TYPE,
	PROFILE_PAGE_MODAL,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchInputWrapper = styled.div<{
	$searchLocation: any;
	$isMobile?: boolean;
	$isHomePage?: boolean;
}>`
	border-radius: 8px;
	background: ${colors.WHITE};
	display: flex;
	align-items: center;

	${props =>
		props.$searchLocation === SEARCH_LOCATION.MID
			? 'margin: 0 0.4em!important;'
			: ''}
	${props =>
		props.$isMobile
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

	${({ $isHomePage }) =>
		$isHomePage &&
		`
		margin: 2.4rem 0 0 !important;
		width: 100%;

		.search-button-icon {
			background: transparent;

			svg path {
				stroke: ${colors.GREY_DS.G2};
			}
		}
	`}
`;

const getPlaceholder = (currentPage: string) => {
	return currentPage === PAGE_TYPE.SEARCH_LIST
		? strings.CITY_SEARCH_PAGE.HEADING_MOBILE
		: '';
};

type SearchBoxElementsProps = {
	currentPage: string;
	showSearchAsButton?: boolean;
	registerOnSubmit?: (...args: any[]) => any;
	placeholder?: string;
	hideSearchSvg?: boolean;
	cityCode?: string;
	onFocusCallback?: (...args: any[]) => any;
	query?: any;
	searchLocation?: string;
	lang?: string;
};

const SearchBoxElements = ({
	registerOnSubmit,
	currentPage,
	lang,
	searchLocation,
	placeholder,
	hideSearchSvg,
	cityCode,
}: SearchBoxElementsProps) => {
	const dispatch = useDispatch();
	const searchFieldRef = useRef() as MutableRefObject<HTMLInputElement>;
	const [query, setQuery] = useState('');
	const [isPageLoaded, setIsPageLoaded] = useState(false);

	const autoFocusHandler = () => {
		const searchInput = document.getElementById(UNIVERSAL_SEARCH_ID);
		if (!searchInput || !isPageLoaded) return;

		dispatch(setActiveModal(PROFILE_PAGE_MODAL.SEARCH));
		window.document.body.style.overflow = 'hidden';
		searchInputFocusHandler({ searchInput, timeout: 320 });
	};

	const handleFocus = () => {
		if (searchLocation === SEARCH_LOCATION.MID) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
				Placement: searchLocation,
			});
			autoFocusHandler();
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

	const handleSearch = () => {
		const value = searchFieldRef.current.value;
		if (!value) return;
		searchFieldRef.current.value = '';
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

	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		setQuery(event.target.value);
	};

	const checkEnter = (target: React.KeyboardEvent) => {
		if (target.key === 'Enter') {
			handleSearch();
		}
	};

	useEffect(() => {
		registerOnSubmit?.(handleSearch);
	}, []);

	useEffect(() => {
		const setPageLoaded = () => {
			setIsPageLoaded(true);
		};

		if (
			document.readyState === DOCUMENT_READY_STATES.INTERACTIVE ||
			document.readyState === DOCUMENT_READY_STATES.COMPLETE
		) {
			setIsPageLoaded(true);
		} else {
			window.addEventListener('DOMContentLoaded', setPageLoaded);
		}

		return () => {
			window.removeEventListener('DOMContentLoaded', setPageLoaded);
		};
	}, []);

	const isSearchPage = currentPage === PAGE_TYPE.SEARCH_LIST;
	return (
		<SearchInputWrapper
			className={`search-input-wrapper`}
			$isMobile={!PlatformUtils.isDesktop()}
			$searchLocation={searchLocation}
			$isHomePage={currentPage === PAGE_TYPE.HOME}
			onClick={!isSearchPage ? handleFocus : undefined}
		>
			<input
				type='text'
				value={query || ''}
				onChange={handleChange}
				ref={searchFieldRef}
				placeholder={placeholder || getPlaceholder(currentPage)}
				onKeyDown={checkEnter}
				onFocus={isSearchPage ? handleFocus : undefined}
				readOnly={!isSearchPage}
			/>
			<Conditional if={!isSearchPage}>
				<SearchPlaceholder
					itemFontLabel={TYPE_LABELS.UI_LABEL_REGULAR}
				/>
			</Conditional>

			<Conditional if={!hideSearchSvg}>
				<div className='search-button-icon'>
					<SearchBoxIcon className='search-svg' />
				</div>
			</Conditional>
		</SearchInputWrapper>
	);
};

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
