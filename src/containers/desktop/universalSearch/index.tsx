import type { MutableRefObject } from 'react';
import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Router from 'next/router';
import { getCurrentCity } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { ScreenReaderOnlyText } from '@headout/espeon/components/common/ScreenReaderOnlyText';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { PrefilledSearchBar } from 'Components/common/prefilledSearchBar';
import RenderOneOf from 'Components/common/renderOneOf';
import SearchPlaceholder from 'Components/common/searchPlaceholder';

import { CloseSVGIcon } from 'Assets/svg/feedPage';
import { SmallSearchIconSvg } from 'Assets/svg/feedPage/SmallSearchIconSvg';
import { Arrow } from 'Assets/svg/homePage';

import { useAppSelector } from 'Hooks/useAppSelector';
import useFetchCloseByCities from 'Hooks/useFetchCloseByCities';
import useSearchResults from 'Hooks/useSearchResults';
import {
	handleSearchBarDropdownEvent,
	handleSearchResultsClick,
} from 'Utils/analytics';
import { APP_ROUTES } from 'Utils/app/constants';
import { scrollElementToBelowHeader } from 'Utils/gen';
import { getRecentEntitiesFromLocalStore } from 'Utils/localStorageUtils';
import { endSearchSession } from 'Utils/searchSession';
import { getCombinedSearchResults, getSearchPageUrl } from 'Utils/searchUtils';
import { getCurrentLanguageCode, getDomainConfig } from 'Utils/stateUtils';
import {
	checkRouteMatch,
	getFirstQueryValue,
	isHomePageUrl,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	DESKTOP_HEADER_CLASSNAME,
	DESKTOP_HEADER_Z_INDEX,
	MAX_RESULTS_SEARCH_DROPDOWN,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
	UNIVERSAL_SEARCH_LISTBOX_ID,
	UNIVERSAL_SEARCH_OPTION_ID_PREFIX,
} from 'Constants/constants';

import TYPE_LABELS from 'Static/typography/labels';

import type { TProps, TReduxStateProps } from './interface';
import {
	ModalOverlay,
	SearchResultLinks,
	StyledUniversalSearchStrip,
	StyledUniversalSearchWrapper,
	UniversalSearchResultsDropdown,
} from './style';
import { generateSearchAnnouncement } from './utils';

const SearchResults = dynamic(() => import('Components/common/searchResults'), {
	ssr: false,
});
const NoSearchResults = dynamic(
	() => import('Components/common/noSearchResults'),
	{ ssr: false },
);

export const TOP_DESTINATIONS = 'Top Destinations';
export const RECENTLY_SEARCHED = 'Recently Searched';

const UniversalSearch = ({
	searchLocation,
	autoScrollOnFocus,
	location,
}: TProps) => {
	const intl = useIntlAdapter();
	const currentCity = useZStore(getCurrentCity);
	const { showCitiesList, lang } = useAppSelector(state => ({
		lang: getCurrentLanguageCode(state),
		showCitiesList: getDomainConfig(state)?.['showCitiesList'],
	})) as Pick<TReduxStateProps, 'showCitiesList' | 'lang'>;

	const containerRef = useRef() as MutableRefObject<HTMLDivElement>;
	const inputRef = useRef() as MutableRefObject<HTMLInputElement>;

	const [universalInputValue, setUniversalInputValue] = useState('');
	const [isUniversalSearchInputFocused, setIsUniversalSearchInputFocused] =
		useState(false);
	const [hoveredItem, setHoveredItem] = useState(0);
	const [activeDescendantId, setActiveDescendantId] = useState('');
	const [shouldFetchClosebyCities, setShouldFetchClosebyCities] =
		useState(false);
	const [searchResultsAnnouncement, setSearchResultsAnnouncement] =
		useState('');
	const isSearchResultsPage = checkRouteMatch(APP_ROUTES.SEARCH, location);
	const prefillText = useMemo(
		() =>
			isSearchResultsPage
				? getFirstQueryValue(location?.query?.q) || undefined
				: undefined,
		[isSearchResultsPage, location?.query?.q],
	);

	const {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		topCategorySearchCodeResults,
		topSubCategorySearchCodeResults,
		rawSearchResults,
		experimentationInfoByType,
		suggestionsRequestId,
	} = useSearchResults(universalInputValue, lang);

	const { closeByCities } = useFetchCloseByCities({
		shouldFetchClosebyCities,
		language: lang,
	});

	const recentCitySearches = getRecentEntitiesFromLocalStore(
		RECENTLY_VIEWED_ENTITIES,
	);
	const searchPageUrl = getSearchPageUrl({
		lang,
		query: universalInputValue,
		currentCity,
	});
	const showCloseByCities =
		closeByCities?.length > 0 &&
		!universalInputValue &&
		!(recentCitySearches?.length > 0);
	const showRecentSearches =
		recentCitySearches?.length > 0 &&
		!showCloseByCities &&
		!universalInputValue;

	const onSearchFocus = () => {
		inputRef.current.focus();
		document.body.style.overflow = 'hidden';

		// Header was overlapping the modal because of the DOM structure.
		if (searchLocation === SEARCH_LOCATION.LEFT) {
			const header = document.getElementsByClassName(
				DESKTOP_HEADER_CLASSNAME,
			)?.[0] as HTMLDivElement;
			header.style.zIndex = '0';
		}
	};

	const onSearchFocusOut = useCallback(() => {
		const header = document.getElementsByClassName(
			DESKTOP_HEADER_CLASSNAME,
		)?.[0] as HTMLDivElement;
		document.body.style.overflow = 'auto';

		if (searchLocation === SEARCH_LOCATION.LEFT && header) {
			// header's default z-index value.
			header.style.zIndex = DESKTOP_HEADER_Z_INDEX.toString();
		}

		setIsUniversalSearchInputFocused(false);
		setUniversalInputValue('');
		setActiveDescendantId('');
		setHoveredItem(0);
	}, [searchLocation]);

	const handleClearInput = () => {
		setUniversalInputValue('');
		inputRef.current.focus();
	};

	const handleUniversalSearchInput = (
		event: React.ChangeEvent<HTMLInputElement>,
	) => {
		setUniversalInputValue(event.target.value);
		setHoveredItem(0);
		setActiveDescendantId('');
	};

	const handleSearchFocus = () => {
		let initialState;
		const isHomePage = isHomePageUrl(location?.pathname ?? '');

		if (autoScrollOnFocus) {
			scrollElementToBelowHeader(
				containerRef.current,
				isHomePage ? 150 : 5,
			);
		}
		if (showCloseByCities) {
			initialState = TOP_DESTINATIONS;
		} else if (showRecentSearches) {
			initialState = RECENTLY_SEARCHED;
		}

		if (!isUniversalSearchInputFocused) {
			handleSearchBarDropdownEvent({
				initialState,
				placement: searchLocation,
				query: universalInputValue,
			});
		}
		setIsUniversalSearchInputFocused(true);
		if (!recentCitySearches?.length) setShouldFetchClosebyCities(true);
		onSearchFocus();
	};

	const handleCloseByCities = () => {
		if (!recentCitySearches?.length) setShouldFetchClosebyCities(true);
	};

	const handleSearchButton = (searchPageUrl: string, isKeyboard = false) => {
		handleResultsClick({
			searchType: isKeyboard
				? ANALYTICS_PROPERTIES.ENTER_KEY
				: ANALYTICS_PROPERTIES.SEARCH_BUTTON,
		});
		if (searchPageUrl && universalInputValue?.trim()?.length)
			Router.push(searchPageUrl);
	};

	const handleResultsClick = ({
		searchType,
		rank,
		resultTitle,
		entityId,
	}: {
		rank?: number | null;
		searchType: string;
		resultTitle?: string | null;
		entityId?: string | number | null;
	}) => {
		handleSearchResultsClick({
			searchType,
			rank,
			resultTitle,
			searchLocation,
			query: universalInputValue,
			experimentationInfoByType,
			suggestionEntityId: entityId,
			suggestionsRequestId,
		});
		onSearchFocusOut();
	};

	const handleSearchPageLinkClick = () =>
		handleResultsClick({
			searchType: ANALYTICS_PROPERTIES.SEARCH_QUERY,
		});

	const handlePrefillClick = () => {
		if (!prefillText) return;
		setUniversalInputValue(prefillText);
		handleSearchFocus();
	};

	const handleKeyBoardKeys = (event: React.KeyboardEvent) => {
		const { key } = event;
		let newHoveredItem = hoveredItem;
		const searchDropdownItems = document.querySelectorAll(
			'.result-link-desktop',
		) as NodeListOf<HTMLDivElement>;
		const currentHoveredElement = document.querySelectorAll(
			'.result-link-desktop.hovered',
		) as NodeListOf<HTMLDivElement>;
		const hasResults = universalInputValue
			? topCitySearchCodeResults.length > 0 ||
			  topCollectionsSearchCodeResults.length > 0 ||
			  topProductSearchCodeResults.length > 0 ||
			  topCategorySearchCodeResults.length > 0 ||
			  topSubCategorySearchCodeResults.length > 0
			: true;

		const getDropdownItem = (itemIndex: number) =>
			searchDropdownItems[itemIndex - 1 > 0 ? itemIndex - 1 : 0];

		const setHoveredItemSelectors = (newHoveredItem: number) => {
			if (newHoveredItem <= 0) return;

			const currentDropdownItem = getDropdownItem(newHoveredItem);
			if (currentHoveredElement?.length > 0) {
				currentHoveredElement[0].classList.remove('hovered');
			}
			currentDropdownItem.classList.add('hovered');
			setActiveDescendantId(currentDropdownItem.id ?? '');
		};

		if (key === 'ArrowDown') {
			newHoveredItem =
				hoveredItem === searchDropdownItems.length
					? 1
					: hoveredItem + 1;
			setHoveredItemSelectors(newHoveredItem);
		} else if (key === 'ArrowUp') {
			newHoveredItem =
				hoveredItem === 1 || hoveredItem === 0
					? searchDropdownItems.length
					: hoveredItem - 1;
			setHoveredItemSelectors(newHoveredItem);
		} else if (key === 'Enter' && hasResults) {
			if (hoveredItem === 0) {
				handleSearchButton(searchPageUrl, true);
			} else {
				const currentDropdownItem = getDropdownItem(hoveredItem);
				currentDropdownItem?.click();
			}
		} else if (key === 'Escape') {
			onSearchFocusOut();
			endSearchSession();
		} else if (key === 'Tab') {
			onSearchFocusOut();
			endSearchSession();
		} else {
			handleSearchFocus();
		}

		setHoveredItem(newHoveredItem);
	};

	useEffect(() => {
		return () => {
			onSearchFocusOut();
		};
	}, [onSearchFocusOut]);

	const combinedSearchResults = getCombinedSearchResults({
		rawSearchResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		topCategorySearchCodeResults,
		topSubCategorySearchCodeResults,
		universalInputValue,
	});
	const showSearchResultsPageLink =
		universalInputValue?.trim()?.length && combinedSearchResults.length;
	const noResultsFound =
		universalInputValue.length > 0 &&
		!isFetchingResults &&
		!combinedSearchResults.length;
	const isLeftLayout = searchLocation === SEARCH_LOCATION.LEFT;
	const showPrefillBar =
		!isUniversalSearchInputFocused && !universalInputValue && !!prefillText;

	// Update ARIA live region announcements for search results
	useEffect(() => {
		if (!isUniversalSearchInputFocused) {
			setSearchResultsAnnouncement('');
			return;
		}

		if (isFetchingResults && universalInputValue) {
			setSearchResultsAnnouncement('Loading search results');
			return;
		}

		const announcement = generateSearchAnnouncement({
			showCloseByCities,
			closeByCities,
			showRecentSearches,
			recentCitySearches,
			universalInputValue,
			noResultsFound,
			combinedSearchResults,
			maxResults: MAX_RESULTS_SEARCH_DROPDOWN,
		});

		if (announcement) {
			setSearchResultsAnnouncement(announcement);
		}
	}, [
		isUniversalSearchInputFocused,
		isFetchingResults,
		universalInputValue,
		showCloseByCities,
		showRecentSearches,
		noResultsFound,
		combinedSearchResults.length,
		closeByCities?.length,
		recentCitySearches?.length,
	]);

	const handleContainerBlur = useCallback(
		(event: React.FocusEvent<HTMLDivElement>) => {
			const isMovingWithinContainer = containerRef.current?.contains(
				event.relatedTarget as Node,
			);
			if (!isMovingWithinContainer && isUniversalSearchInputFocused) {
				onSearchFocusOut();
				endSearchSession();
			}
		},
		[onSearchFocusOut, isUniversalSearchInputFocused],
	);

	if (!showCitiesList) return null;

	return (
		<StyledUniversalSearchStrip
			$leftLayout={isLeftLayout}
			ref={containerRef}
			onBlur={handleContainerBlur}
		>
			<Conditional if={isUniversalSearchInputFocused}>
				<ModalOverlay
					onClick={() => {
						onSearchFocusOut();
						endSearchSession();
					}}
				/>
			</Conditional>
			<StyledUniversalSearchWrapper
				$isSearchFocused={isUniversalSearchInputFocused}
				$leftLayout={isLeftLayout}
			>
				<Conditional
					if={!isUniversalSearchInputFocused && !universalInputValue}
				>
					<RenderOneOf
						positionalConditions={[!!prefillText, !prefillText]}
					>
						<PrefilledSearchBar
							query={prefillText ?? ''}
							variant='overlay'
							onClick={handlePrefillClick}
						/>
						<SearchPlaceholder
							itemFontLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						/>
					</RenderOneOf>
				</Conditional>
				<input
					id={UNIVERSAL_SEARCH_ID}
					type='search'
					autoComplete='off'
					value={universalInputValue}
					onChange={handleUniversalSearchInput}
					onFocus={handleSearchFocus}
					onKeyDown={handleKeyBoardKeys}
					onMouseEnter={handleCloseByCities}
					ref={inputRef}
					aria-label={intl.t('CITY_SEARCH_PAGE.HEADING')}
					role='combobox'
					aria-autocomplete='list'
					aria-expanded={isUniversalSearchInputFocused}
					aria-controls={UNIVERSAL_SEARCH_LISTBOX_ID}
					aria-activedescendant={activeDescendantId || undefined}
				/>
				<Conditional if={!showPrefillBar}>
					<RenderOneOf
						positionalConditions={[
							!universalInputValue,
							Boolean(universalInputValue),
						]}
					>
						<SmallSearchIconSvg
							onClick={handleSearchFocus}
							className={'search-helper-icon'}
						/>
						<CloseSVGIcon
							onClick={handleClearInput}
							role='button'
							className={'search-helper-icon'}
						/>
					</RenderOneOf>
				</Conditional>
			</StyledUniversalSearchWrapper>

			{/* ARIA live region for announcing dynamic search result changes */}
			<ScreenReaderOnlyText
				props={{
					'aria-live': 'polite',
					'aria-atomic': true,
					'aria-relevant': 'additions text',
				}}
			>
				{searchResultsAnnouncement}
			</ScreenReaderOnlyText>

			<Conditional if={isUniversalSearchInputFocused}>
				<UniversalSearchResultsDropdown
					$leftLayout={isLeftLayout}
					$isSearchFocused={isUniversalSearchInputFocused}
					id={UNIVERSAL_SEARCH_LISTBOX_ID}
					role='listbox'
					aria-label='Search results'
				>
					<Conditional if={showCloseByCities}>
						<SearchResults
							title={intl.t('CITY_SEARCH_PAGE.CLOSE_CITIES')}
							results={closeByCities}
							numberOfResults={3}
							isNearBy
							handleResultsClick={handleResultsClick}
							optionIdPrefix={UNIVERSAL_SEARCH_OPTION_ID_PREFIX}
						/>
					</Conditional>

					<Conditional if={showRecentSearches}>
						<SearchResults
							title={intl.t('CITY_SEARCH_PAGE.RECENT_SEARCHES')}
							results={recentCitySearches}
							numberOfResults={5}
							isRecentSearches
							handleResultsClick={handleResultsClick}
							optionIdPrefix={UNIVERSAL_SEARCH_OPTION_ID_PREFIX}
						/>
					</Conditional>

					<Conditional if={universalInputValue.length}>
						<SearchResults
							title={intl.t('SEARCH_RESULTS')}
							results={combinedSearchResults}
							numberOfResults={MAX_RESULTS_SEARCH_DROPDOWN}
							isSearchResults
							handleResultsClick={handleResultsClick}
							optionIdPrefix={UNIVERSAL_SEARCH_OPTION_ID_PREFIX}
						/>
					</Conditional>

					<Conditional if={showSearchResultsPageLink}>
						<Link
							prefetch={false}
							href={searchPageUrl}
							passHref
							legacyBehavior
						>
							<SearchResultLinks
								className={'result-link-desktop'}
								id={`${UNIVERSAL_SEARCH_OPTION_ID_PREFIX}-search-all`}
								role='option'
								tabIndex={-1}
								aria-selected={false}
								onClick={handleSearchPageLinkClick}
							>
								<div className={'search-item-container'}>
									<LSpan className={'search-text'}>
										{intl.t('STICKY_FOOTER.HEADING.SEARCH')}
									</LSpan>
									<LSpan className={'query-text'}>
										{universalInputValue}
									</LSpan>
								</div>
								<Arrow aria-hidden='true' />
							</SearchResultLinks>
						</Link>
					</Conditional>

					<Conditional if={noResultsFound}>
						<NoSearchResults />
					</Conditional>
				</UniversalSearchResultsDropdown>
			</Conditional>
		</StyledUniversalSearchStrip>
	);
};

export default UniversalSearch;
