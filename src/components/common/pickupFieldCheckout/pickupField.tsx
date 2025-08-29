import { useEffect } from 'react';

import { Box } from '@headout/eevee';

import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import GlobaNotes from 'Components/common/pickupFieldCheckout/globalNotes';
import PickupFieldInput from 'Components/common/pickupFieldCheckout/pickupFieldInput';
import PickupModal from 'Components/common/pickupFieldCheckout/smartPickupModal/pickupModal';
import PickupPopupSlide from 'Components/common/pickupFieldCheckout/smartPickupPopupSlide/pickupPopupSlide';
import {
	pickupFieldInputContainerStyles,
	pickupFieldMobileInputContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupFieldProps } from 'Components/common/pickupFieldCheckout/types';
import RenderOneOf from 'Components/common/renderOneOf';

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
			<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
				<PickupPopupSlide
					isMobile={isMobile}
					onSetUserDetails={onSetUserDetails}
					onSetTourUserDetails={onSetTourUserDetails}
				/>
				<PickupModal
					isMobile={isMobile}
					onSetUserDetails={onSetUserDetails}
					onSetTourUserDetails={onSetTourUserDetails}
				/>
			</RenderOneOf>
			<GlobaNotes isMobile={isMobile} />
		</Box>
	);
};

export default PickupField;
