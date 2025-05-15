import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import { strings } from '@headout/aqua';

import { InputsWrapper } from 'Components/common/airportTransfers/selectPage/styles';
import Image from 'Components/common/image';
import { DateTimeSelectorMobile } from 'Components/mobile/airportTransfers/dateTimeSelector';
import { LocationPickerMobile } from 'Components/mobile/airportTransfers/locationPicker';
import { PaxSelectorMobile } from 'Components/mobile/airportTransfers/paxSelector';

import { isSearchFormComplete } from 'Utils/airportTransfers/index';
import { trackEvent } from 'Utils/analytics';
import { isWhitelabel } from 'Utils/hostUtils';
import { getHost } from 'Utils/stateUtils';

import { setTransferType } from 'Actions/airportTransferSearch';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { SELECT_PAGE } from 'Constants/analytics';

import searchBackgroundIllustration from 'Static/svg/desktop/airportTransfers/searchPageBackground.svg';

export function TransfersSearchForm({
	setShowResultsScreen,
	onSearch,
}: {
	onSearch: () => void;
	setShowResultsScreen: (show: boolean, push?: boolean) => void;
}) {
	const { ATState, host } = useSelector<
		RootStateOrAny,
		{ ATState: TAirportTransfersSearchFormState; host: string }
	>(state => ({
		ATState: state.airportTransfersBookingDataStore,
		host: getHost(state),
	}));
	const pushToResultsScreen = !isWhitelabel({ host });

	const selectedTab = ATState.transferType;

	const dispatch = useDispatch();

	const setSelectedTab = (
		selectedTab: TAirportTransfersSearchFormState['transferType'],
	) => dispatch(setTransferType(selectedTab));

	const isSearchDisabled = !isSearchFormComplete(ATState);

	const handleSearchClick = () => {
		onSearch();
		setShowResultsScreen(true, pushToResultsScreen);

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			Label: 'Search',
			Date: ATState.pickupDate,
			Time: ATState.pickupTime,
			'Transfer Type':
				ATState.transferType === 'AIRPORT_PICKUP'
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

				<DateTimeSelectorMobile />
				<PaxSelectorMobile />

				<Button
					color='purps'
					variant='primary'
					className='search-button'
					disabled={isSearchDisabled}
					onClick={handleSearchClick}
					size='medium'
					text={strings.PRIVATE_AIRPORT_TRANSFER.SEARCH}
				/>
			</InputsWrapper>

			<Image
				src={searchBackgroundIllustration}
				alt='background illustration'
				layout='fill'
			/>
		</PageContainer>
	);
}

const PageContainer = styled.div`
	height: calc(100svh - 56px);
	padding: 1.5rem;
	position: relative;
	z-index: 999;
	${InputsWrapper} {
		filter: none;
		grid-template-columns: 1fr;
		grid-auto-flow: row;

		grid-row-gap: 1rem;
		z-index: 10;
		// slideUpPopup.tsx
		.slideup-popup-content-wrapper {
			padding-bottom: 0.5rem;
		}

		.slideup-popup-slide-body {
			height: calc(100% - 4.5rem);
			position: relative;
			overflow: hidden !important;

			.field {
				margin-top: 1.25rem;
			}
		}
	}

	.search-button {
		width: 100%;
		padding: 0.75rem;
	}

	img {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100vw;
		z-index: 2;
	}
`;
