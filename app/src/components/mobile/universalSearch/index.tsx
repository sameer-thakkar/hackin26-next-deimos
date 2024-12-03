'use client';

import React, {
	type MutableRefObject,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { TCollection } from 'app/src/api/collection';
import { fetchCollections } from 'app/src/api/collection';
import type { TCurrency } from 'app/src/api/currency';
import type { TLanguage } from 'app/src/api/language';
import { useAtomValue } from 'jotai';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { ChevronBack } from 'Assets/commonSvgs';
import { CloseSVGIcon } from 'Assets/svg/feedPage';
import { SearchIcon } from 'Assets/svg/header/SearchIcon';

import { appAtom } from 'State/atoms/app';
import { cityAtom } from 'State/atoms/city';
import { currencyAtom } from 'State/atoms/currency';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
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
import { getCombinedSearchResults, getSearchPageUrl } from 'Utils/searchUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	GLOBAL_CITY_CODE,
	MAX_RESULTS_SEARCH_DROPDOWN,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';

import colors from 'Static/typography/colors';

import SearchResults from '../../common/searchResults';
import {
	RECENTLY_SEARCHED,
	TOP_DESTINATIONS,
} from '../../desktop/universalSearch';

import {
	backIcon,
	closeIcon,
	crossIconContainer,
	iconContainer,
	queryText,
	searchBoxWrapper,
	searchInput,
	searchInputContainer,
	searchItemContainer,
	searchResultLinks,
	searchResultsWrapper,
	searchtext,
	universalSearchWrapper,
} from './styles';
import type { TProps } from './types';

const NoSearchResults = dynamic(() => import('../../common/noSearchResults'), {
	ssr: false,
});

const UNIVERSAL_SEARCH_RESULTS_WRAPPER = 'universal-search-results-wrapper';

const UniversalSearch = ({ visible, activeModal, onClose }: TProps) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const currentCity = useAtomValue(cityAtom);
	const { currentPage, cityCode = GLOBAL_CITY_CODE } = useAtomValue(appAtom);
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;
	const { code: currencyCode } = useAtomValue(currencyAtom) as TCurrency;

	const getCollections = useCallback(async () => {
		const collections = await fetchCollections({
			cityCode,
			currencyCode,
			languageCode: lang,
			limit: getCollectionLimit(currentPage),
		});
		setCollections(collections as TCollection[]);
	}, [cityCode, currencyCode, currentPage, lang]);

	const inputRef = useRef() as MutableRefObject<HTMLInputElement>;
	const resultsContainerRef = useRef() as MutableRefObject<HTMLDivElement>;

	const [universalInputValue, setUniversalInputValue] = useState('');
	const [isUniversalSearchInputFocused, setIsUniversalSearchInputFocused] =
		useState(false);
	const [shouldFetchClosebyCities, setShouldFetchClosebyCities] =
		useState(false);
	const [recentCitySearches, setRecentCitySearches] = useState([]);
	const [collections, setCollections] = useState<TCollection[]>([]);

	const {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
	} = useSearchResults(universalInputValue, lang);

	const { closeByCities } = useFetchCloseByCities({
		shouldFetchClosebyCities,
		language: lang,
	});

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
	}: {
		rank?: number | null;
		searchType: string;
		resultTitle?: string | null;
	}) => {
		handleSearchResultsClick({
			searchType,
			rank,
			resultTitle,
			searchLocation: SEARCH_LOCATION.TOP,
			query: universalInputValue,
		});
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
				return dictionary.CITY_SEARCH_PAGE.HEADING_MOBILE;
		}
	};

	const onBackIconClick = () => {
		onClose();
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.SEARCH_BACK_TAPPED,
		});
	};

	const handleSearchPageLinkClick = () =>
		handleResultsClick({
			searchType: ANALYTICS_PROPERTIES.SEARCH_QUERY,
		});

	useEffect(() => {
		setRecentCitySearches(
			getRecentEntitiesFromLocalStore(RECENTLY_VIEWED_ENTITIES),
		);
	}, []);

	useEffect(() => {
		if (!collections.length) {
			getCollections();
		}
	}, [collections, getCollections]);

	useEffect(() => {
		if (visible) {
			window.document.documentElement.style.overflow = 'hidden';
			window.document.body.style.position = 'relative';
			window.document.body.style.height = '100vh';
		} else {
			window.document.documentElement.style.overflow = '';
			window.document.body.style.overflow = '';
			window.document.body.style.position = '';
			window.document.body.style.height = '';
		}
	}, [visible]);

	useDidUpdateEffect(() => {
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
		collections.map(collection => collection.id),
		collections.reduce((acc, collection) => {
			acc[String(collection.id)] = collection;
			return acc;
		}, {} as Record<string, TCollection>),
	);

	return (
		<PopUpSlide
			visible={visible}
			isSelectorModal
			allowTouchEvents
			onClose={onClose}
			scrollContainerId={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
		>
			<div className={universalSearchWrapper}>
				<div className={searchBoxWrapper}>
					<div
						className={searchInputContainer({
							focussed: isUniversalSearchInputFocused,
						})}
					>
						<div className={backIcon} onClick={onBackIconClick}>
							<ChevronBack />
						</div>
						<input
							id={UNIVERSAL_SEARCH_ID}
							className={searchInput}
							type='search'
							autoComplete='off'
							value={universalInputValue}
							placeholder={getSearchPlaceholder()}
							onChange={handleUniversalSearchInput}
							onFocus={handleSearchFocus}
							onBlur={handleSearchBlur}
							onKeyDown={handleKeyDown}
							ref={inputRef}
							aria-label={
								dictionary.CITY_SEARCH_PAGE.HEADING_MOBILE
							}
						/>
					</div>

					<Conditional if={universalInputValue}>
						<div
							className={crossIconContainer}
							onClick={handleCrossButton}
						>
							<CloseSVGIcon className={closeIcon} />
						</div>
					</Conditional>
				</div>

				<Conditional
					if={
						!doesUniversalSearchResultExists && !universalInputValue
					}
				>
					<div
						ref={resultsContainerRef}
						id={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
						className={searchResultsWrapper}
					>
						<Conditional if={showCloseByCities}>
							<SearchResults
								title={dictionary.CITY_SEARCH_PAGE.CLOSE_CITIES}
								results={closeByCities}
								numberOfResults={3}
								isNearBy
								handleResultsClick={handleResultsClick}
							/>
							<SearchResults
								title={dictionary.TOP_COLLECTIONS}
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
								title={
									dictionary.CITY_SEARCH_PAGE.RECENT_SEARCHES
								}
								results={recentCitySearches}
								numberOfResults={5}
								isRecentSearches={true}
								handleResultsClick={handleResultsClick}
							/>
						</Conditional>
					</div>
				</Conditional>

				<Conditional if={universalInputValue.length && !noResultsFound}>
					<div
						ref={resultsContainerRef}
						id={UNIVERSAL_SEARCH_RESULTS_WRAPPER}
						className={searchResultsWrapper}
					>
						<SearchResults
							title={dictionary.SEARCH_RESULTS}
							results={combinedSearchResults}
							numberOfResults={MAX_RESULTS_SEARCH_DROPDOWN}
							isSearchResults
							handleResultsClick={handleResultsClick}
						/>

						<Conditional if={combinedSearchResults.length}>
							<Link href={searchPageUrl} passHref legacyBehavior>
								<a
									className={searchResultLinks}
									onClick={handleSearchPageLinkClick}
								>
									<div className={iconContainer}>
										<SearchIcon
											stroke={colors.GREY_DS.G2}
										/>
									</div>
									<div className={searchItemContainer}>
										<LSpan className={searchtext}>
											{dictionary.SEE_MORE_RESULTS_FOR}
										</LSpan>
										<p className={queryText}>
											{universalInputValue}
										</p>
									</div>
								</a>
							</Link>
						</Conditional>
					</div>
				</Conditional>

				<Conditional if={noResultsFound}>
					<NoSearchResults />
				</Conditional>
			</div>
		</PopUpSlide>
	);
};

export default UniversalSearch;
