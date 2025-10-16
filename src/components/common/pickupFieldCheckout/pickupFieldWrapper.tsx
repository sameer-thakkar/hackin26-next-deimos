import { useEffect, useRef } from 'react';
import type {
	TPickupFieldWrapperProps,
	TPickupLocationFieldMeta,
} from 'src/components/common/pickupFieldCheckout/types';

import { Box } from '@headout/eevee';

import { EVENT } from 'Components/common/pickupFieldCheckout/constants';
import { PickupContextProvider } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import PickupField from 'Components/common/pickupFieldCheckout/pickupField';
import PickupFieldHeader from 'Components/common/pickupFieldCheckout/pickupFieldHeader';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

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
	const pickupFieldContainerRef = useRef<HTMLDivElement | null>(null);

	const isOnScreen = useOnScreen({
		ref: pickupFieldContainerRef,
		disconnectAfterOneIntersection: true,
	});

	useEffect(() => {
		if (!isOnScreen || !pickupFieldContainerRef.current) return;
		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_SECTION_VIEWED,
			[EVENT.PROPERTY.IS_COMBO]: isCombo,
		});
	}, [isOnScreen]);

	if (pickupLocationFields?.length === 0) return null;

	return (
		<div
			ref={pickupFieldContainerRef}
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
		</div>
	);
};

export default PickupFieldWrapper;
