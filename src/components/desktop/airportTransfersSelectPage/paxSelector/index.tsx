import type { Dispatch } from 'react';
import React, { forwardRef, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { strings } from '@headout/aqua';
import { Dropdown, Icon } from '@headout/eevee';
import Users from '@headout/onix/web/ui/stroke/Users';
import { css } from '@headout/pixie/css';

import NumberPicker from 'Components/common/numberPicker';

import type { TAirportTransfersSearchFormStatePartialUpdate } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { pushStateToQuery } from 'Utils/airportTransfers';
import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';

import type { TAirportTransfersSearchActions } from 'Actions/airportTransferSearch';
import { setPaxAndLuggage } from 'Actions/airportTransferSearch';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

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
		trackEvent({
			eventName: ANALYTICS_EVENTS.AIRPORT_TRANSFERS.FIELD_CLICKED,
			'Field Name': 'Passengers',
		});
	};

	return (
		<PaxSelectorContainer
			$isFocused={isPaxSelectOpen}
			ref={paxSelectDropdownRef}
		>
			<Dropdown.Root
				open={isPaxSelectOpen}
				onOpenChange={setIsPaxSelectOpen}
				modal={false}
			>
				<Dropdown.Trigger
					className={css({
						width: '100%',
					})}
				>
					<Field
						icon={
							<Icon
								svg={Users}
								className={LeftAlignInGridStyles}
							/>
						}
						onClick={handleFieldClick}
						title={strings.PRIVATE_AIRPORT_TRANSFER.GUESTS}
						placeholderTitle={
							strings.PRIVATE_AIRPORT_TRANSFER.ADD_GUESTS
						}
						value={fieldString}
						isFocused={isPaxSelectOpen}
						qaMarker='Passengers-field'
					/>
				</Dropdown.Trigger>

				<Dropdown.Content
					align='end'
					width='auto'
					className={css({
						minWidth: '12rem!',
					})}
				>
					<PaxSelectDropdown
						paxAndLuggage={paxAndLuggage}
						onChange={onChange}
					/>
				</Dropdown.Content>
			</Dropdown.Root>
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
	const onChangeD = useCallback(
		debounce(onChange, 150) as typeof onChange,
		[],
	);

	const handlePassengerChange = (value: number) => {
		const update = {
			PASSENGERS: value,
		};

		dispatch(setPaxAndLuggage(update));

		pushStateToQuery({
			paxAndLuggage: update,
		});

		// Because componentDidMount of NumberPicker calls onChange and will trigger onChange on opening of the dropdown
		if (value === paxAndLuggage.PASSENGERS) {
			return;
		}

		onChangeD({
			paxAndLuggage: update,
		});

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_PAX_UPDATED,
			[ANALYTICS_PROPERTIES.PAX_COUNT]: value,
			[ANALYTICS_PROPERTIES.PAX_TYPE]: 'Adult',
		});
	};

	const PAX_OPTIONS = [
		{
			label: strings.PRIVATE_AIRPORT_TRANSFER.GUESTS,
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
					setValue={handlePassengerChange}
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

const LeftAlignInGridStyles = css({
	gridRow: 'span 2',
});
