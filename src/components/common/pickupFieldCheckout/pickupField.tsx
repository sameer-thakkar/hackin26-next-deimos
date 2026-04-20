import { useEffect } from 'react';

import { Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import PickupFieldInput from 'Components/common/pickupFieldCheckout/pickupFieldInput';
import PickupPopupSlide from 'Components/common/pickupFieldCheckout/smartPickupPopupSlide/pickupPopupSlide';
import {
	pickupFieldInputContainerStyles,
	pickupFieldMobileInputContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupFieldProps } from 'Components/common/pickupFieldCheckout/types';

const PickupField = ({
	isMobile = false,
	pickupLocationField,
	isCombo,
	booking,
	pricing,
	onSetUserDetails,
	onSetTourUserDetails,
	forceValidate,
}: TPickupFieldProps) => {
	const { setPickupLocationField, setIsCombo, setBooking, setPricing } =
		usePickupContext();

	useEffect(() => {
		if (pickupLocationField) {
			setPickupLocationField(pickupLocationField);
		}
	}, [pickupLocationField]);

	useEffect(() => {
		setIsCombo(isCombo ?? false);
	}, [isCombo]);

	useEffect(() => {
		if (booking) {
			setBooking(booking);
		}
	}, [booking]);

	useEffect(() => {
		if (pricing) {
			setPricing(pricing);
		}
	}, [pricing]);

	return (
		<Box
			className={
				isMobile
					? pickupFieldMobileInputContainerStyles
					: pickupFieldInputContainerStyles
			}
		>
			<PickupFieldInput
				isMobile={isMobile}
				pricing={pricing}
				forceValidate={forceValidate}
			/>
			<Conditional if={isMobile}>
				<PickupPopupSlide
					isMobile={isMobile}
					onSetUserDetails={onSetUserDetails}
					onSetTourUserDetails={onSetTourUserDetails}
				/>
			</Conditional>
		</Box>
	);
};

export default PickupField;
