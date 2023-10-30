import { useCallback, useEffect, useState } from 'react';
import { RootStateOrAny, useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import { LoadingWaveDots } from 'Components/common/airportTransfers/loadingWaveDots';
import { InputsWrapper } from 'Components/common/airportTransfers/selectPage/styles';
import Button from 'Components/common/button';
import { DateTimeSelector } from 'Components/desktop/airportTransfersSelectPage/dateTimeSelector';
import { LocationPicker } from 'Components/desktop/airportTransfersSelectPage/locationPicker';
import { PaxSelector } from 'Components/desktop/airportTransfersSelectPage/paxSelector';

import {
	TAirportTransfersSearchFormStatePartialUpdate,
	useFetchTransferQuotes,
} from 'Hooks/airportTransfers/useFetchTransferQuotes';
import { useSyncStateToRoute } from 'Hooks/airportTransfers/useSyncStateToRoute';
import { isSearchFormComplete } from 'Utils/airportTransfers/index';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getBooking, getProduct } from 'Utils/stateUtils';

import { setTransferType } from 'Actions/airportTransferSearch';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import {
	TAirportTransfersSearchFormState,
	TTransferType,
} from 'Reducers/airportTransfersBookingDataStore';

import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

import BookingFlowHeader from '../bookingFlowHeader';

import { SearchResults } from './searchResults';
import { MainContainer, SearchContainer } from './styles';

const AirportTransfersSelectScreenDesktop = () => {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const selectedTab = state.transferType;

	const dispatch = useDispatch();

	const setSelectedTab = (tab: TTransferType) =>
		dispatch(setTransferType(tab));

	const { searchResults, onSearch, resetSearchResults } =
		useFetchTransferQuotes(state);

	const isSearchButtonDisabled =
		!isSearchFormComplete(state) ||
		searchResults.status[state.transferType] === 'FETCHING';

	const [hasSearchedOnce, setHasSearchedOnce] = useState(false);

	useSyncStateToRoute(isSearchFormComplete(state), state);

	// Search on mount if the form is complete
	useEffect(() => {
		if (
			isSearchFormComplete(state) &&
			!searchResults.quotes.AIRPORT_DROPOFF.length &&
			!searchResults.quotes.AIRPORT_PICKUP.length
		) {
			onSearch();
			setHasSearchedOnce(true);
		}
	}, []);

	const router = useRouter();
	const productId = router.query.id as string;

	const currencyCode = useSelector<RootStateOrAny, string>(
		state => getProduct(state, productId).currency.code ?? 'USD',
	);

	useEffect(() => {
		triggerSelectPageEvents({
			flowType: ANALYTICS_FLOW_TYPE.AIRPORT_TRANSFERS,
			price: null,
			currencyCode: currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount: 1, // airport transfsers will always have 1 tour
			id: productId,
		});
	}, []);

	const booking = useSelector((state: RootStateOrAny) =>
		getBooking(state, productId),
	);

	if (!booking.selectedDate && state.pickupDate) {
		dispatch(
			setBookingDate({
				id: productId,
				date: state.pickupDate,
			}),
		);
	}

	if (!booking.selectedTime && state.pickupTime) {
		dispatch(
			setBookingTime({
				id: productId,
				time: state.pickupTime,
			}),
		);
	}

	const searchWithUpdate = useCallback(
		(update?: TAirportTransfersSearchFormStatePartialUpdate) => {
			const shouldAutoSearchOnInputsChange =
				hasSearchedOnce && !isSearchButtonDisabled;

			if (shouldAutoSearchOnInputsChange) {
				onSearch(update);
			}
		},
		[hasSearchedOnce, isSearchButtonDisabled, onSearch],
	);

	const handleSearch = async () => {
		await onSearch();
		setHasSearchedOnce(true);
	};

	const hasResults = searchResults.status[state.transferType] !== 'INIT';

	return (
		<MainContainer>
			<BookingFlowHeader />

			<SearchContainer $showLower={!hasResults}>
				<PaddingWrapper>
					<InputsWrapper>
						<LocationPicker
							selectedTab={selectedTab}
							setSelectedTab={setSelectedTab}
							onChange={searchWithUpdate}
						/>

						<DateTimeSelector onChange={searchWithUpdate} />

						<PaxSelector onChange={searchWithUpdate} />

						<Button
							data-qa-marker='search-button'
							primary
							styleClassName='search-button'
							disabledClassName='disabled-button'
							disabled={isSearchButtonDisabled}
							onClick={handleSearch}
						>
							{searchResults.status[state.transferType] ===
							'FETCHING' ? (
								<LoadingWaveDots />
							) : (
								'Search'
							)}
						</Button>
					</InputsWrapper>
				</PaddingWrapper>
			</SearchContainer>

			<SearchResults
				quotes={searchResults.quotes[state.transferType]}
				status={searchResults.status[state.transferType]}
			/>
		</MainContainer>
	);
};

export default AirportTransfersSelectScreenDesktop;

const PaddingWrapper = styled.div`
	width: 125rem;
	min-width: max-content;
	margin: 0 auto;
	padding: 0 2.4rem;
	height: 100%;
	flex: 1;
`;
