import PickupFieldWrapper from 'Components/common/pickupFieldCheckout/pickupFieldWrapper';

import { getTourUserFields } from 'Utils/bookingUtils';
import {
	getPickupLocationField,
	getPickupLocationFieldIndex,
} from 'Utils/pickupFieldCheckoutScreen';
import { mergeUserFields } from 'Utils/userFieldsUtils';

const CustomPickupLocationField = ({
	booking,
	pricing,
	onSetUserDetails,
	onSetTourUserDetails,
	forceValidate,
	isCombo,
	bookings,
	isMobile,
}: any) => {
	const getPickupLocationFields = () => {
		if (isCombo) {
			return getComboPickupLocationFields();
		}
		return getNonComboPickupLocationFields();
	};

	const getComboPickupLocationFields = () => {
		let comboPickupLocationFields = pricing?.tourIds?.map((tourId: any) => {
			const tourUserFields = getTourUserFields(booking, tourId);
			if (!tourUserFields) return null;

			const pickupLocationField = getPickupLocationField(
				tourUserFields?.[0],
			);
			const pickupLocationFieldIndex = getPickupLocationFieldIndex(
				tourUserFields?.[0],
			);

			if (!pickupLocationField) return null;

			return {
				index: pickupLocationFieldIndex,
				tourId,
				pickupLocationField,
			};
		});

		comboPickupLocationFields = comboPickupLocationFields?.filter(
			(field: any) => field !== null && field !== undefined,
		);

		if (!comboPickupLocationFields?.length) return [];

		return comboPickupLocationFields;
	};

	const getNonComboPickupLocationFields = () => {
		const userFields = mergeUserFields(bookings);

		if (!userFields) return [];

		const primaryGuestFields = userFields?.[0];

		if (!primaryGuestFields) return [];

		const pickupLocationField = getPickupLocationField(primaryGuestFields);
		const pickupLocationFieldIndex =
			getPickupLocationFieldIndex(primaryGuestFields);

		if (!pickupLocationField) return [];

		return [
			{
				index: pickupLocationFieldIndex,
				tourId: booking?.selectedTourId,
				pickupLocationField,
			},
		];
	};

	return (
		<PickupFieldWrapper
			pickupLocationFields={getPickupLocationFields()}
			isCombo={isCombo}
			isMobile={isMobile}
			booking={booking}
			pricing={pricing}
			onSetUserDetails={onSetUserDetails}
			onSetTourUserDetails={onSetTourUserDetails}
			forceValidate={forceValidate}
		/>
	);
};

export default CustomPickupLocationField;
