import type { Dispatch } from 'react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import Users from '@headout/onix/web/ui/stroke/Users';

import Conditional from 'Components/common/conditional';
import { PaxItem } from 'Components/desktop/airportTransfersSelectPage/paxSelector';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { pushStateToQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';

import type { TAirportTransfersSearchActions } from 'Actions/airportTransferSearch';
import {
	searchFormNextStep,
	searchFormPrevStep,
	setCurrentFormStep,
} from 'Actions/airportTransferSearch';
import type {
	TAirportTransfersSearchFormState,
	TSearchFormStep,
} from 'Reducers/airportTransfersBookingDataStore';

import {
	AIRPORT_TRANSFERS_MAX_PAX,
	MWEB_BOTTOM_SHEET_HEIGHT_VIEWPORT_UNITS,
} from 'Constants/airportTransfers';
import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

import { BottomSheetNavigation } from '../bottomSheetNavigation';
import { Field } from '../field';

export const PaxSelectorMobile = () => {
	const [isPaxSelectOpen, setIsPaxSelectOpen] = useState(false);

	const currentStep = useSelector<any, TSearchFormStep>(
		state => state.airportTransfersBookingDataStore.currentFormStep,
	);

	const paxAndLuggage = useSelector<
		any,
		TAirportTransfersSearchFormState['paxAndLuggage']
	>(state => state.airportTransfersBookingDataStore.paxAndLuggage);

	const dispatch = useDispatch<Dispatch<TAirportTransfersSearchActions>>();

	useEffect(() => {
		if (currentStep === 'paxAndLuggage' && !isPaxSelectOpen) {
			setIsPaxSelectOpen(true);
		}
	}, [currentStep]);

	useEffect(() => {
		if (isPaxSelectOpen) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type': 'Passengers',
			});
		}
	}, [isPaxSelectOpen]);

	const handleFieldClick = () => {
		dispatch(setCurrentFormStep('paxAndLuggage'));

		setIsPaxSelectOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name': 'Passengers',
		});
	};

	const fieldText = `${paxAndLuggage.PASSENGERS} ${
		paxAndLuggage.PASSENGERS > 1
			? strings.PRIVATE_AIRPORT_TRANSFER.GUESTS
			: strings.PRIVATE_AIRPORT_TRANSFER.GUEST
	}`;

	return (
		<PAXItemsWrapper>
			<Field
				icon={<Icon svg={Users} />}
				placeholder={strings.PRIVATE_AIRPORT_TRANSFER.GUESTS}
				onClick={handleFieldClick}
				readOnly
				value={fieldText}
				qaMarker='input-Passengers'
			/>

			<Conditional if={isPaxSelectOpen}>
				<PAXAndLuggageSelectBottomSheet
					paxAndLuggage={paxAndLuggage}
					dispatch={dispatch}
					setIsPaxSelectOpen={setIsPaxSelectOpen}
				/>
			</Conditional>
		</PAXItemsWrapper>
	);
};

const PAXItemsWrapper = styled.div`
	.slideup-popup-slide-body {
		padding-top: 1.25rem !important;
	}
`;

const PAXAndLuggageSelectBottomSheet = ({
	paxAndLuggage,
	dispatch,
	setIsPaxSelectOpen,
}: {
	paxAndLuggage: TAirportTransfersSearchFormState['paxAndLuggage'];
	dispatch: Dispatch<TAirportTransfersSearchActions>;
	setIsPaxSelectOpen: (show: boolean) => void;
}) => {
	const [adultPax, setAdultPax] = useState(paxAndLuggage.PASSENGERS);

	const handleNextClick = () => {
		setIsPaxSelectOpen(false);

		dispatch(searchFormNextStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Next',
			'Drawer Type': 'Passengers',
		});
	};

	const handleBackClick = () => {
		setIsPaxSelectOpen(false);

		dispatch(searchFormPrevStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Back',
			'Drawer Type': 'Passengers',
		});
	};

	useEffect(() => {
		// set global state on unmount
		return () => {
			dispatch({
				type: 'SET_PAX_AND_LUGGAGE',
				payload: {
					PASSENGERS: adultPax,
				},
			});

			pushStateToQuery({
				paxAndLuggage: {
					PASSENGERS: adultPax,
				},
			});
		};
	}, [adultPax, dispatch]);

	const handlePassengerChange = (value: number) => {
		setAdultPax(value);

		// Because componentDidMount of NumberPicker calls onChange and will trigger onChange on opening of the dropdown
		if (value === paxAndLuggage.PASSENGERS) {
			return;
		}

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_PAX_UPDATED,
			[ANALYTICS_PROPERTIES.PAX_COUNT]: value,
			[ANALYTICS_PROPERTIES.PAX_TYPE]: 'Adult',
		});
	};

	const isNextDisabled = adultPax === 0;

	return (
		<SlideUpPopup
			showCloseButton
			onClose={() => setIsPaxSelectOpen(false)}
			popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_VIEWPORT_UNITS}
			heading={strings.PRIVATE_AIRPORT_TRANSFER.GUESTS}
		>
			<PaxItem
				value={adultPax}
				setValue={handlePassengerChange}
				label={strings.PRIVATE_AIRPORT_TRANSFER.GUESTS}
				description=''
				min={1}
				max={AIRPORT_TRANSFERS_MAX_PAX}
			/>
			<BottomSheetNavigation
				currentStepNumber={4}
				handleBackClick={handleBackClick}
				handleNextClick={handleNextClick}
				isNextDisabled={isNextDisabled}
			/>
		</SlideUpPopup>
	);
};
