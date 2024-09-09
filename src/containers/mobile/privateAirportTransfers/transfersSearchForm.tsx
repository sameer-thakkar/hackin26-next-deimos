import { RootStateOrAny, useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { InputsWrapper } from 'Components/common/airportTransfers/selectPage/styles';
import Button from 'Components/common/button';
import { DateTimeSelectorMobile } from 'Components/mobile/airportTransfers/dateTimeSelector';
import { LocationPickerMobile } from 'Components/mobile/airportTransfers/locationPicker';
import { PaxSelectorMobile } from 'Components/mobile/airportTransfers/paxSelector';

import { isSearchFormComplete } from 'Utils/airportTransfers/index';
import { trackEvent } from 'Utils/analytics';

import { setTransferType } from 'Actions/airportTransferSearch';
import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { SELECT_PAGE } from 'Constants/analytics';

export function TransfersSearchForm({
	setShowResultsScreen,
	onSearch,
}: {
	onSearch: () => void;
	setShowResultsScreen: (show: boolean) => void;
}) {
	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const selectedTab = state.transferType;

	const dispatch = useDispatch();

	const setSelectedTab = (
		selectedTab: TAirportTransfersSearchFormState['transferType'],
	) => dispatch(setTransferType(selectedTab));

	const isSearchDisabled = !isSearchFormComplete(state);

	const handleSearchClick = () => {
		onSearch();
		setShowResultsScreen(true);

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

	return (
		<PageContainer>
			<InputsWrapper>
				<LocationPickerMobile
					selectedTab={selectedTab}
					setSelectedTab={setSelectedTab}
				/>

				<PaxSelectorMobile />

				<DateTimeSelectorMobile />

				<Button
					primary
					styleClassName='search-button'
					disabledClassName='disabled-button'
					disabled={isSearchDisabled}
					onClick={isSearchDisabled ? undefined : handleSearchClick}
				>
					Search
				</Button>
			</InputsWrapper>
		</PageContainer>
	);
}

const PageContainer = styled.div`
	height: 100svh;
	padding: 1.5rem;
	background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};

	${InputsWrapper} {
		filter: none;
		grid-template-columns: 1fr;
		grid-auto-flow: row;

		grid-row-gap: 1rem;

		// slideUpPopup.tsx
		.slideup-popup-content-wrapper {
			padding-bottom: 1.25rem;
		}

		.slideup-popup-slide-body {
			height: calc(100% - 4.5rem);
			position: relative;
			overflow: hidden !important;
		}
	}

	.search-button {
		width: 100%;
		padding: 0.75rem;
	}
`;
