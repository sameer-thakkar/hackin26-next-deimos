import React, { Dispatch, forwardRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { strings } from '@headout/aqua';

import NumberPicker from 'Components/common/numberPicker';

import { PAXIcon } from 'Assets/svg/airportTransfers/search';

import { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { pushStateToQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';

import {
	setPaxAndLuggage,
	TAirportTransfersSearchActions,
} from 'Actions/airportTransferSearch';
import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { AIRPORT_TRANSFERS_MAX_PAX } from 'Constants/airportTransfers';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { Field } from '../field';

import {
	PaxItemContainer,
	PaxSelectDropdownContainer,
	PaxSelectorContainer,
} from './style';

export const PaxSelector = ({
	onChange,
}: {
	onChange: (update: TAirportTransfersSearchFormStatePartialUpdate) => void;
}) => {
	const [isPaxSelectOpen, setIsPaxSelectOpen] = React.useState(false);

	const paxSelectDropdownRef = React.useRef<HTMLDivElement>(null);

	useCaptureClickOutside(paxSelectDropdownRef, () =>
		setIsPaxSelectOpen(false),
	);

	const [paxAndLuggage, currentFormStep] = useSelector<
		any,
		[
			TAirportTransfersSearchFormState['paxAndLuggage'],
			TAirportTransfersSearchFormState['currentFormStep'],
		]
	>(state => [
		state.airportTransfersBookingDataStore.paxAndLuggage,
		state.airportTransfersBookingDataStore.currentFormStep,
	]);

	useEffect(() => {
		if (currentFormStep === 'paxAndLuggage' && !paxAndLuggage.PASSENGERS) {
			setIsPaxSelectOpen(true);
		}
	}, [currentFormStep, paxAndLuggage.PASSENGERS]);

	const fieldString = `${paxAndLuggage.PASSENGERS}  ${
		paxAndLuggage.PASSENGERS > 1
			? strings.PRIVATE_AIRPORT_TRANSFER.GUESTS
			: strings.PRIVATE_AIRPORT_TRANSFER.GUEST
	}`;

	const handleFieldClick = () => {
		setIsPaxSelectOpen(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name': 'Passengers',
		});
	};

	return (
		<PaxSelectorContainer $isFocused={isPaxSelectOpen}>
			<Field
				icon={<PAXIcon />}
				onClick={handleFieldClick}
				title={strings.PRIVATE_AIRPORT_TRANSFER.GUESTS}
				placeholderTitle={strings.PRIVATE_AIRPORT_TRANSFER.ADD_GUESTS}
				value={fieldString}
				isFocused={isPaxSelectOpen}
			/>

			{isPaxSelectOpen ? (
				<PaxSelectDropdown
					ref={paxSelectDropdownRef}
					paxAndLuggage={paxAndLuggage}
					onChange={onChange}
				/>
			) : null}
		</PaxSelectorContainer>
	);
};

const PaxSelectDropdown = forwardRef<
	HTMLDivElement,
	{
		paxAndLuggage: TAirportTransfersSearchFormState['paxAndLuggage'];
		onChange: (
			update: TAirportTransfersSearchFormStatePartialUpdate,
		) => void;
	}
>(function PaxSelectDropdownWithoutRef({ paxAndLuggage, onChange }, ref) {
	const dispatch = useDispatch<Dispatch<TAirportTransfersSearchActions>>();

	const handlePassengerChange = (value: number) => {
		const update = {
			PASSENGERS: value,
			LUGGAGE:
				paxAndLuggage.LUGGAGE === paxAndLuggage.PASSENGERS
					? value
					: paxAndLuggage.LUGGAGE,
		};

		dispatch(setPaxAndLuggage(update));

		pushStateToQuery({
			paxAndLuggage: update,
		});

		// Because componentDidMount of NumberPicker calls onChange and will trigger onChange on opening of the dropdown
		if (value === paxAndLuggage.PASSENGERS) {
			return;
		}

		onChange({
			paxAndLuggage: update,
		});

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_PAX_UPDATED,
			[ANALYTICS_PROPERTIES.PAX_COUNT]: value,
			[ANALYTICS_PROPERTIES.PAX_TYPE]: 'Adult',
		});
	};

	const handleLuggageChange = (value: number) => {
		if (value === paxAndLuggage.LUGGAGE) {
			return;
		}

		dispatch(setPaxAndLuggage({ LUGGAGE: value }));

		pushStateToQuery({
			paxAndLuggage: {
				...paxAndLuggage,
				LUGGAGE: value,
			},
		});

		onChange({
			paxAndLuggage: {
				...paxAndLuggage,
				LUGGAGE: value,
			},
		});
	};

	const PAX_OPTIONS = [
		{
			label: strings.PRIVATE_AIRPORT_TRANSFER.ADULT_CHILD,
			key: 'PASSENGERS',
			description: '',
			min: 1,
			max: AIRPORT_TRANSFERS_MAX_PAX,
		},
	];

	return (
		<PaxSelectDropdownContainer
			ref={ref}
			data-qa-marker='pax-select-dropdown'
		>
			{PAX_OPTIONS.map(({ label, key, description, min, max }) => (
				<PaxItem
					label={label}
					description={description}
					key={label}
					min={min}
					max={max}
					value={paxAndLuggage[key as keyof typeof paxAndLuggage]}
					setValue={
						key === 'PASSENGERS'
							? handlePassengerChange
							: handleLuggageChange
					}
				/>
			))}
		</PaxSelectDropdownContainer>
	);
});

export const PaxItem = ({
	value,
	setValue,
	label,
	description,
	min,
	max,
}: {
	value: number;
	setValue: (value: number) => void;
	label: string;
	description: string;
	min: number;
	max: number;
}) => {
	return (
		<PaxItemContainer data-qa-marker='pax-item'>
			<div>
				<p className='label'>{label}</p>
				<div className='pax-description'>{description}</div>
			</div>

			<NumberPicker
				value={value}
				minValue={min}
				maxValue={max}
				onChange={setValue}
			/>
		</PaxItemContainer>
	);
};
