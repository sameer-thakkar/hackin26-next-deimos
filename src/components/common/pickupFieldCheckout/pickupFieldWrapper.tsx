import type {
	TPickupFieldWrapperProps,
	TPickupLocationFieldMeta,
} from 'src/components/common/pickupFieldCheckout/types';

import { Box } from '@headout/eevee';

import { PickupContextProvider } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import PickupField from 'Components/common/pickupFieldCheckout/pickupField';
import PickupFieldHeader from 'Components/common/pickupFieldCheckout/pickupFieldHeader';

import {
	pickupFieldContainerStyles,
	pickupFieldInputWrapperStyles,
	pickupFieldMobileContainerStyles,
	pickupFieldMobileInputWrapperStyles,
} from './styles';

const PickupFieldWrapper = ({
	isMobile = false,
	pickupLocationFields,
	isCombo,
	booking,
	pricing,
	onSetUserDetails,
	onSetTourUserDetails,
	forceValidate,
}: TPickupFieldWrapperProps) => {
	if (pickupLocationFields?.length === 0) return null;

	return (
		<Box
			className={
				isMobile
					? pickupFieldMobileContainerStyles
					: pickupFieldContainerStyles
			}
		>
			<PickupFieldHeader isMobile={isMobile} />
			<Box
				className={
					isMobile
						? pickupFieldMobileInputWrapperStyles
						: pickupFieldInputWrapperStyles
				}
			>
				{pickupLocationFields?.map(
					(field: TPickupLocationFieldMeta) => {
						return (
							<PickupContextProvider
								key={field?.pickupLocationField?.id}
							>
								<PickupField
									isMobile={isMobile}
									isCombo={isCombo}
									pickupLocationField={
										field?.pickupLocationField
									}
									booking={booking}
									pricing={pricing}
									onSetUserDetails={onSetUserDetails}
									onSetTourUserDetails={onSetTourUserDetails}
									forceValidate={forceValidate}
								/>
							</PickupContextProvider>
						);
					},
				)}
			</Box>
		</Box>
	);
};

export default PickupFieldWrapper;
