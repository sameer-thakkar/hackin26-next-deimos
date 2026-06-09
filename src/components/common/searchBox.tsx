import type { ChangeEvent, MutableRefObject } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCurrentCityCode as getZCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import SearchPlaceholder from 'Components/common/searchPlaceholder';

import { SearchBoxIcon } from 'Assets/svg/feedPage/SearchBoxIcon';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { handleSearchBarDropdownEvent, trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { searchInputFocusHandler } from 'Utils/searchUtils';
import { getCurrentLanguageCode, getCurrentPage } from 'Utils/stateUtils';
import { getApiString, getWebPathString } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setActiveModal } from 'Actions/app';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	PAGE_TYPE,
	PROFILE_PAGE_MODAL,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchInputWrapper = styled.div<{
	$searchLocation: any;
	$isMobile?: boolean;
	$isHomePage?: boolean;
	$transparentSearchIcon?: boolean;
	$fullWidth?: boolean;
}>`
	border-radius: 8px;
	background: ${colors.WHITE};
	display: flex;
	align-items: center;

	${props =>
		props.$searchLocation === SEARCH_LOCATION.MID
			? 'margin: 0 0.25rem!important;'
			: ''}
	${props =>
		props.$isMobile
			? `
            margin: 0 2.5rem!important;
        `
			: ''}

    &.search-input-wrapper {
		position: relative;
		z-index: 1;
		height: 3.25rem;
		overflow: hidden;
		top: -1.25rem;
		white-space: nowrap;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
		display: flex;
		padding: 4px;

		input {
			color: ${colors.GREY_DS.G4a};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			margin: 0.75rem 0.5357rem;
			border: 0;
			display: inline-block;
			width: 100%;
		}
	}

	.search-button-icon {
		background: ${colors.PURPS};
		padding: 0.75rem;
		border-radius: 0.5rem;
		width: 2.75rem;
		height: 2.75rem;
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
        margin: 1.5rem 0 0 !important;
        width: 100%;
	`}
	${({ $fullWidth }) =>
		$fullWidth &&
		`
        margin: 0 1.5rem !important;
	`}

	${({ $transparentSearchIcon }) =>
		$transparentSearchIcon &&
		`
		.search-button-icon {
            background: transparent;

            svg path {
                stroke: ${colors.GREY_DS.G2};
			}
		}
	`}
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
	lang?: string;
	transparentSearchButton?: boolean;
	fullWidth?: boolean;
	className?: string;
};

const SearchBoxElements = ({
	registerOnSubmit,
	currentPage,
	lang,
	searchLocation,
	placeholder,
	hideSearchSvg,
	cityCode,
	transparentSearchButton = false,
	fullWidth = false,
	className,
}: SearchBoxElementsProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const searchFieldRef = useRef() as MutableRefObject<HTMLInputElement>;
	const [query, setQuery] = useState('');

	const autoFocusHandler = () => {
		const searchInput = document.getElementById(UNIVERSAL_SEARCH_ID);
		if (!searchInput) return;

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
			handleSearchBarDropdownEvent({
				placement: searchLocation,
				query,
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

	const isSearchPage = currentPage === PAGE_TYPE.SEARCH_LIST;
	return (
		<SearchInputWrapper
			className={
				className
					? `search-input-wrapper ${className}`
					: 'search-input-wrapper'
			}
			$isMobile={!PlatformUtils.isDesktop()}
			$searchLocation={searchLocation}
			$isHomePage={currentPage === PAGE_TYPE.HOME}
			$transparentSearchIcon={transparentSearchButton}
			$fullWidth={fullWidth}
			onClick={!isSearchPage ? handleFocus : undefined}
		>
			<input
				id={UNIVERSAL_SEARCH_ID}
				type='text'
				value={query || ''}
				onChange={handleChange}
				ref={searchFieldRef}
				placeholder={
					placeholder ||
					(currentPage === PAGE_TYPE.SEARCH_LIST
						? intl.t('CITY_SEARCH_PAGE.HEADING_MOBILE')
						: '')
				}
				onKeyDown={checkEnter}
				onFocus={isSearchPage ? handleFocus : undefined}
				readOnly={!isSearchPage}
				aria-label={intl.t('CITY_SEARCH_PAGE.HEADING_MOBILE')}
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
	const lang =
		ownProps.router.query.lang ||
		ownProps.lang ||
		getCurrentLanguageCode(state);
	const zState = ownProps?.zState ?? {};
	const cityCode = getApiString(getZCurrentCityCode(zState) ?? '');
	return {
		lang,
		cityCode,
		query,
		currentPage: ownProps.currentPage || getCurrentPage(state),
	};
};

const selectSearchBoxZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
});

const ConnectedSearchBoxElements = (ownProps: any) => {
	const zState = useZStore(selectSearchBoxZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	return (
		<SearchBoxElements {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default withRouter(
	ConnectedSearchBoxElements as any,
) as React.ComponentType<SearchBoxElementsProps>;
