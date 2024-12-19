import { useCallback, useEffect, useState } from 'react';
import type { RootStateOrAny} from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import { strings } from '@headout/aqua';

import { InputsWrapper } from 'Components/common/airportTransfers/selectPage/styles';
import { BrandLoader } from 'Components/common/brandLoader';
import { DateTimeSelector } from 'Components/desktop/airportTransfersSelectPage/dateTimeSelector';
import { LocationPicker } from 'Components/desktop/airportTransfersSelectPage/locationPicker';
import { PaxSelector } from 'Components/desktop/airportTransfersSelectPage/paxSelector';

import type {
	TAirportTransfersSearchFormStatePartialUpdate} from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import {
	useFetchTransferQuotes,
} from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { isSearchFormComplete } from 'Utils/airportTransfers/index';
import { trackEvent } from 'Utils/analytics';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getBooking, getProduct } from 'Utils/stateUtils';

import { setTransferType } from 'Actions/airportTransferSearch';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import type {
	TAirportTransfersSearchFormState,
	TTransferType,
} from 'Reducers/airportTransfersBookingDataStore';

import { SELECT_PAGE } from 'Constants/analytics';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

import BookingFlowHeader from '../bookingFlowHeader';

import { SearchResults } from './searchResults';
import { MainContainer, SearchContainer } from './styles';

const PrivateAirportTransfersSelectScreenDesktop = () => {
	const [isLoading, setIsLoading] = useState(true);

	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const selectedTab = state.transferType;

	const dispatch = useDispatch();

	const setSelectedTab = (tab: TTransferType) =>
		dispatch(setTransferType(tab));

	const { searchResults, onSearch } = useFetchTransferQuotes(state);

	const isSearchButtonDisabled =
		!isSearchFormComplete(state) ||
		searchResults.status[state.transferType] === 'FETCHING';

	const [hasSearchedOnce, setHasSearchedOnce] = useState(false);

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
		setIsLoading(false);
	}, []);

	const router = useRouter();
	const productId = router.query.id as string;

	const currencyCode = useSelector<RootStateOrAny, string>(
		state => getProduct(state, productId).currency.code ?? 'USD',
	);

	useEffect(() => {
		triggerSelectPageEvents({
			flowType: ANALYTICS_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFERS,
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
				hasSearchedOnce && isSearchFormComplete(state);

			if (shouldAutoSearchOnInputsChange) {
				onSearch(update);
			}
		},
		[hasSearchedOnce, isSearchButtonDisabled, onSearch],
	);

	const handleSearch = async () => {
		await onSearch();
		setHasSearchedOnce(true);

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			Label: 'Search',
			Date: state.pickupDate,
			Time: state.pickupTime,
			'Transfer Type':
				state.transferType === 'AIRPORT_PICKUP'
					? 'Airport Pickup'
					: 'Airport Dropoff',
		});
	};

	const hasResults = searchResults.status[state.transferType] !== 'INIT';

	return (
		<MainContainer>
			<BookingFlowHeader />

			{isLoading && <BrandLoader isLoading />}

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
							isLoading={
								searchResults.status[state.transferType] ===
								'FETCHING'
							}
							color='purps'
							variant='primary'
							className='search-button'
							disabled={isSearchButtonDisabled}
							onClick={handleSearch}
							size='large'
							text={strings.PRIVATE_AIRPORT_TRANSFER.SEARCH}
						/>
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

export default PrivateAirportTransfersSelectScreenDesktop;

const PaddingWrapper = styled.div`
	width: 75rem;
	min-width: max-content;
	margin: 0 auto;
	height: 100%;
`;
