import { Dispatch, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { PaxItem } from 'Components/desktop/airportTransfersSelectPage/paxSelector';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { PAXIcon } from 'Assets/svg/airportTransfers/search';

import { pushStateToQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';

import {
	searchFormNextStep,
	searchFormPrevStep,
	setCurrentFormStep,
	TAirportTransfersSearchActions,
} from 'Actions/airportTransferSearch';
import {
	TAirportTransfersSearchFormState,
	TSearchFormStep,
} from 'Reducers/airportTransfersBookingDataStore';

import {
	AIRPORT_TRANSFERS_MAX_PAX,
	MWEB_BOTTOM_SHEET_HEIGHT_PERCENT,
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
				'Drawer Type': 'Pax selection',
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

	const fieldText = `${paxAndLuggage.PASSENGERS} Adult, ${paxAndLuggage.LUGGAGE} Luggage`;

	return (
		<PAXItemsWrapper>
			<Field
				icon={<PAXIcon />}
				placeholder='Passengers'
				onClick={handleFieldClick}
				readOnly
				value={fieldText}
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
		padding-top: 0.5rem !important;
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
	const [luggage, setLuggage] = useState(paxAndLuggage.LUGGAGE);

	const handleNextClick = () => {
		setIsPaxSelectOpen(false);

		dispatch(searchFormNextStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Next',
			'Drawer Type': 'Pax selection',
		});
	};

	const handleBackClick = () => {
		setIsPaxSelectOpen(false);

		dispatch(searchFormPrevStep());

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: 'Back',
			'Drawer Type': 'Pax selection',
		});
	};

	useEffect(() => {
		// set global state on unmount
		return () => {
			dispatch({
				type: 'SET_PAX_AND_LUGGAGE',
				payload: {
					PASSENGERS: adultPax,
					LUGGAGE: luggage,
				},
			});

			pushStateToQuery({
				paxAndLuggage: {
					PASSENGERS: adultPax,
					LUGGAGE: luggage,
				},
			});
		};
	}, [adultPax, dispatch, luggage]);

	const handlePassengerChange = (value: number) => {
		setAdultPax(value);
		if (adultPax === luggage) {
			setLuggage(value);
		}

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
			popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_PERCENT}
			heading='Passengers'
		>
			<PaxItem
				value={adultPax}
				setValue={handlePassengerChange}
				label='Adult/Child'
				description=''
				min={1}
				max={AIRPORT_TRANSFERS_MAX_PAX}
			/>

			<PaxItem
				value={luggage}
				setValue={setLuggage}
				label='Luggage'
				description=''
				min={0}
				max={AIRPORT_TRANSFERS_MAX_PAX}
			/>

			<BottomSheetNavigation
				currentStepNumber={2}
				handleBackClick={handleBackClick}
				handleNextClick={handleNextClick}
				isNextDisabled={isNextDisabled}
			/>
		</SlideUpPopup>
	);
};
