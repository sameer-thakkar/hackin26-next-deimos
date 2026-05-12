import { useEffect, useState } from 'react';

import AerInput from '@headout/aer/src/atoms/Input';
import FormElement from '@headout/aer/src/molecules/FormElement';
import { Box, Icon, Input } from '@headout/eevee';
import ArrowRight from '@headout/onix/web/ui/arrow/stroke/ArrowRight';

import { FloatingTextField } from 'Containers/common/fields/floatingTextField';

import { EVENT } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import { pickupFieldInputStyles } from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupFieldInputProps } from 'Components/common/pickupFieldCheckout/types';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import { trackEvent } from 'Utils/analytics';
import {
	getAddressContent,
	isPredefinedLocationPickup,
	setIsMapViewUtil,
} from 'Utils/pickupFieldCheckoutScreen';
import { getTour } from 'Utils/pricingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const PickupFieldInput = ({
	isMobile = false,
	pricing,
	forceValidate,
}: TPickupFieldInputProps) => {
	const intl = useIntlAdapter();
	const {
		setShowPickupSlide,
		pickupLocationField,
		confirmedLocation,
		setIsMapView,
		isCombo,
		showPickupSlide,
		setWasMapView,
	} = usePickupContext();
	const tour = getTour(pricing, pickupLocationField?.tourId);
	const parentProductName = tour?.parentProductName ?? '';
	const [error, setError] = useState<string | null>(null);
	const [hasModalBeenOpened, setHasModalBeenOpened] = useState(false);

	const checkErrorMessage = () => {
		if (!pickupLocationField) return null;

		// FIX: Show error only after modal has been closed OR when forceValidated
		// AND the modal is not currently open
		if (
			(hasModalBeenOpened || forceValidate) &&
			!showPickupSlide && // Don't show error while modal is open
			pickupLocationField.required &&
			!confirmedLocation?.displayName
		) {
			return intl.t('ERROR_IS_REQUIRED');
		}

		return null;
	};

	useEffect(() => {
		const errorMessage = checkErrorMessage();
		setError(errorMessage);
	}, [
		pickupLocationField,
		confirmedLocation,
		forceValidate,
		hasModalBeenOpened,
		showPickupSlide,
	]);

	const handlePickupFieldClick = () => {
		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_SECTION_CLICKED,
			[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
				pickupLocationField,
			)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
		});
		setHasModalBeenOpened(true);
		setShowPickupSlide(true);
		if (isPredefinedLocationPickup(pickupLocationField)) {
			setIsMapViewUtil(
				pickupLocationField,
				false,
				setIsMapView,
				setWasMapView,
			);
		}
	};

	const renderPickupFieldInput = () => {
		const label = isCombo
			? intl.formatMessage(
					'PICKUP_FIELD_CHECKOUT.INPUT_LABEL_COMBO',
					parentProductName,
			  )
			: intl.t('PICKUP_FIELD_CHECKOUT.INPUT_LABEL');

		const inputValue = getAddressContent(
			pickupLocationField,
			confirmedLocation,
		);
		const customIcon = error ? (
			<ErrorIcon />
		) : (
			<Icon
				svg={ArrowRight}
				height={isMobile ? 20 : 24}
				width={isMobile ? 20 : 24}
			/>
		);

		if (!isMobile) {
			return (
				<FormElement
					size='full'
					forElement='pickup-field-input'
					{...(isCombo && label && { title: label })}
				>
					<Input
						{...(!error && customIcon
							? { suffix: customIcon }
							: {})}
						inputSize='large'
						readOnly
						onFocus={e => e.target.blur()}
						value={inputValue}
						className={pickupFieldInputStyles}
						error={error ?? null}
						placeholder={intl.t(
							'PICKUP_FIELD_CHECKOUT.INPUT_PLACEHOLDER',
						)}
					/>
				</FormElement>
			);
		}

		return (
			<FloatingTextField
				title={label}
				value={inputValue}
				hasValue={!!confirmedLocation?.displayName?.trim()}
				error={error ?? null}
				icon={customIcon}
			>
				<AerInput
					size='full'
					readOnly
					value={inputValue}
					unStyled
					required
				/>
			</FloatingTextField>
		);
	};

	return (
		<Box onClick={handlePickupFieldClick}>{renderPickupFieldInput()}</Box>
	);
};

export default PickupFieldInput;
