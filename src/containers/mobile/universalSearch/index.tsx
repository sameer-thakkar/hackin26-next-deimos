import type { MutableRefObject } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	RECENTLY_SEARCHED,
	TOP_DESTINATIONS,
} from 'Containers/desktop/universalSearch';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SearchResults from 'Components/common/searchResults';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { ChevronBack } from 'Assets/commonSvgs';
import { CloseSVGIcon } from 'Assets/svg/feedPage';
import { SearchIcon } from 'Assets/svg/header/SearchIcon';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import useFetchCloseByCities from 'Hooks/useFetchCloseByCities';
import useSearchResults from 'Hooks/useSearchResults';
import {
	handleSearchBarDropdownEvent,
	handleSearchResultsClick,
	trackEvent,
} from 'Utils/analytics';
import { getDetailedCollectionData } from 'Utils/categoryUtils';
import { getCollectionLimit } from 'Utils/collectionsUtils';
import { getRecentEntitiesFromLocalStore } from 'Utils/localStorageUtils';
import { endSearchSession } from 'Utils/searchSession';
import {
	getCombinedSearchResults,
	getSearchPageUrl,
	searchInputFocusHandler,
} from 'Utils/searchUtils';
import {
	getActiveModal,
	getAllCollectionIds,
	getCollectionsMap,
	getCurrentLanguageCode,
	getCurrentPage,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchCollections } from 'Thunks/collections';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	GLOBAL_CITY_CODE,
	MAX_RESULTS_SEARCH_DROPDOWN,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';

import colors from 'Static/typography/colors';

import type { TProps, TReduxStateProps } from './interface';
import {
	BackIcon,
	SearchBoxWrapper,
	SearchInputContainer,
	SearchResultLinks,
	SearchResultsWrapper,
	UniversalSearchWrapper,
} from './style';

const NoSearchResults = dynamic(
	() => import('Components/common/noSearchResults'),
	{ ssr: false },
);

const UNIVERSAL_SEARCH_RESULTS_WRAPPER = 'universal-search-results-wrapper';

const UniversalSearch = ({ visible, onClose }: TProps) => {
	const intl = useIntlAdapter();
	const currentCity = useZStore(getZCurrentCity);
	const citiesMap = useZStore(getZCitiesMap);
	const currentCityCode = currentCity?.cityCode;

	const {
		lang,
		collectionsMap,
		collectionIds,
		activeModal,
		currentPage,
	}: TReduxStateProps = useAppSelector(state => ({
		lang: getCurrentLanguageCode(state),
		collectionsMap: getCollectionsMap(state),
		collectionIds: getAllCollectionIds(state, currentCityCode) || [],
		activeModal: getActiveModal(state),
		currentPage: getCurrentPage(state),
	}));
	const dispatch = useAppDispatch();
	const searchPrefillQuery = useZStore(s => s.searchPrefillQuery);
	const setSearchPrefillQuery = useZStore(s => s.setSearchPrefillQuery);

	const inputRef = useRef() as MutableRefObject<HTMLInputElement>;
	const resultsContainerRef = useRef() as MutableRefObject<HTMLDivElement>;

	const [universalInputValue, setUniversalInputValue] = useState('');
	const [isUniversalSearchInputFocused, setIsUniversalSearchInputFocused] =
		useState(false);
	const [shouldFetchClosebyCities, setShouldFetchClosebyCities] =
		useState(false);

	const {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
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

	const handleUniversalSearchInput = (
		event: React.ChangeEvent<HTMLInputElement>,
	) => setUniversalInputValue(event.target.value);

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
			searchLocation: SEARCH_LOCATION.TOP,
			query: universalInputValue,
			experimentationInfoByType,
			suggestionEntityId: entityId,
			suggestionsRequestId,
		});
		setUniversalInputValue('');
		setIsUniversalSearchInputFocused(false);
		onClose();
	};

	const handleSearchFocus = () => {
		let initialState;

		if (showCloseByCities) {
			initialState = TOP_DESTINATIONS;
		} else if (showRecentSearches) {
			initialState = RECENTLY_SEARCHED;
		}

		handleSearchBarDropdownEvent({
			initialState,
		});
		if (!recentCitySearches?.length) setShouldFetchClosebyCities(true);
		setIsUniversalSearchInputFocused(true);
	};

	const handleSearchBlur = () => setIsUniversalSearchInputFocused(false);

	const handleCrossButton = () => {
		setUniversalInputValue('');
		setIsUniversalSearchInputFocused(false);
		inputRef.current?.focus();
	};

	const handleKeyDown = (event: React.KeyboardEvent) => {
		const { key } = event;

		if (key === 'Enter') {
			inputRef.current.blur();
		}
	};

	const getSearchPlaceholder = () => {
		switch (true) {
			case isUniversalSearchInputFocused:
				return '';
			default:
				return intl.t('CITY_SEARCH_PAGE.HEADING_MOBILE');
		}
	};

	const onBackIconClick = () => {
		setUniversalInputValue('');
		setIsUniversalSearchInputFocused(false);
		onClose();
		endSearchSession();
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.SEARCH_BACK_TAPPED,
		});
	};

	const handleSearchPageLinkClick = () =>
		handleResultsClick({
			searchType: ANALYTICS_PROPERTIES.SEARCH_QUERY,
		});

	useEffect(() => {
		const resetDocumentScrollLock = () => {
			const { documentElement, body } = window.document;
			documentElement.style.overflow = '';
			body.style.overflow = '';
			body.style.position = '';
			body.style.height = '';
		};

		if (!visible) {
			resetDocumentScrollLock();
			return;
		}

		const { documentElement, body } = window.document;
		documentElement.style.overflow = 'hidden';
		body.style.position = 'relative';
		body.style.height = '100dvh';

		return () => {
			resetDocumentScrollLock();
		};
	}, [visible]);

	useEffect(() => {
		if (!shouldFetchClosebyCities) return;

		const currentCityCode = currentCity?.cityCode || GLOBAL_CITY_CODE;

		dispatch(
			fetchCollections({
				lang,
				cityCode: currentCityCode,
				limit: getCollectionLimit(currentPage),
			}),
		);
	}, [shouldFetchClosebyCities, currentCity?.cityCode, dispatch, lang]);

	useDidUpdateEffect(() => {
		if (searchPrefillQuery) {
			setUniversalInputValue(searchPrefillQuery);
			setIsUniversalSearchInputFocused(true);
			setSearchPrefillQuery(null);
			if (inputRef.current) {
				searchInputFocusHandler({
					searchInput: inputRef.current,
					timeout: 320,
				});
			}
			return;
		}
		inputRef.current?.blur();
		setUniversalInputValue('');
	}, [activeModal]);

	useEffect(() => {
		const input = inputRef.current;
		const resultsContainer = resultsContainerRef.current;
		const blurInput = () => input.blur();

		const options: AddEventListenerOptions & EventListenerOptions = {
			passive: true,
		};
		resultsContainer?.addEventListener('touchstart', blurInput, options);
		return () => {
			resultsContainer?.removeEventListener(
				'touchstart',
				blurInput,
				options,
			);
		};
	}, []);

	const combinedSearchResults = getCombinedSearchResults({
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		universalInputValue,
	});
	const doesUniversalSearchResultExists = !!(
		topCitySearchCodeResults?.length > 0 ||
		topProductSearchCodeResults?.length > 0 ||
		topCollectionsSearchCodeResults?.length > 0
	);
	const noResultsFound =
		universalInputValue &&
		!isFetchingResults &&
		!combinedSearchResults.length;
	const detailedCollectionData = getDetailedCollectionData(
		collectionIds,
		collectionsMap,
		citiesMap,
	);
	const searchInputContainerClass = isUniversalSearchInputFocused
		? 'focused-input'
		: '';

	return (
		<PopUpSlide
			visible={visible}
			isSelectorModal
			allowTouchEvents
			onClose={onClose}
			scrollContainerId={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
		>
			<UniversalSearchWrapper>
				<SearchBoxWrapper>
					<SearchInputContainer className={searchInputContainerClass}>
						<BackIcon onClick={onBackIconClick}>
							<ChevronBack />
						</BackIcon>
						<input
							id={UNIVERSAL_SEARCH_ID}
							type='search'
							autoComplete='off'
							value={universalInputValue}
							placeholder={getSearchPlaceholder()}
							onChange={handleUniversalSearchInput}
							onFocus={handleSearchFocus}
							onBlur={handleSearchBlur}
							onKeyDown={handleKeyDown}
							ref={inputRef}
							aria-label={intl.t(
								'CITY_SEARCH_PAGE.HEADING_MOBILE',
							)}
						/>
					</SearchInputContainer>

					<Conditional if={universalInputValue}>
						<div
							className={'cross-icon-container'}
							onClick={handleCrossButton}
						>
							<CloseSVGIcon className={'close-svg'} />
						</div>
					</Conditional>
				</SearchBoxWrapper>

				<Conditional
					if={
						!doesUniversalSearchResultExists && !universalInputValue
					}
				>
					<SearchResultsWrapper
						ref={resultsContainerRef}
						id={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
					>
						<Conditional if={showCloseByCities}>
							<SearchResults
								title={intl.t('CITY_SEARCH_PAGE.CLOSE_CITIES')}
								results={closeByCities}
								numberOfResults={3}
								isNearBy
								handleResultsClick={handleResultsClick}
							/>
							<SearchResults
								title={intl.t('TOP_THINGS_TO_DO_WORLDWIDE')}
								results={detailedCollectionData}
								numberOfResults={5}
								isRecentSearches
								isNearBy
								isTopCollections
								handleResultsClick={handleResultsClick}
							/>
						</Conditional>

						<Conditional if={showRecentSearches}>
							<SearchResults
								title={intl.t(
									'CITY_SEARCH_PAGE.RECENT_SEARCHES',
								)}
								results={recentCitySearches}
								numberOfResults={5}
								isRecentSearches={true}
								handleResultsClick={handleResultsClick}
							/>
						</Conditional>
					</SearchResultsWrapper>
				</Conditional>

				<Conditional if={universalInputValue.length && !noResultsFound}>
					<SearchResultsWrapper
						ref={resultsContainerRef}
						id={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
					>
						<SearchResults
							title={intl.t('SEARCH_RESULTS')}
							results={combinedSearchResults}
							numberOfResults={MAX_RESULTS_SEARCH_DROPDOWN}
							isSearchResults
							handleResultsClick={handleResultsClick}
						/>

						<Conditional
							if={
								combinedSearchResults.length &&
								universalInputValue?.trim()?.length
							}
						>
							<Link
								prefetch={false}
								href={searchPageUrl}
								passHref
								legacyBehavior
							>
								<SearchResultLinks
									className='result-link'
									onClick={handleSearchPageLinkClick}
								>
									<div className={'icon-container'}>
										<SearchIcon
											stroke={colors.GREY_DS.G2}
										/>
									</div>
									<div className={'search-item-container'}>
										<LSpan className='search-text '>
											{intl.t('SEE_MORE_RESULTS_FOR')}
										</LSpan>
										<p className='query-text'>
											{universalInputValue}
										</p>
									</div>
								</SearchResultLinks>
							</Link>
						</Conditional>
					</SearchResultsWrapper>
				</Conditional>

				<Conditional if={noResultsFound}>
					<NoSearchResults />
				</Conditional>
			</UniversalSearchWrapper>
		</PopUpSlide>
	);
};

export default UniversalSearch;
