import { useEffect, useRef } from 'react';

import { Box, Text } from '@headout/eevee';
import type { TModalRef } from '@headout/espeon/components/common/Modal';
import { Modal } from '@headout/espeon/components/common/Modal';

import Conditional from 'Components/common/conditional';
import SlideCommonContent from 'Components/common/pickupFieldCheckout/common/slideCommonContent';
import { EVENT } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupModalBodyStyles,
	pickupModalHeaderContainerStyles,
	pickupModalHeaderStyles,
	pickupModalOverlayStyles,
	pickupModalRootStyles,
	pickupModalStyles,
	pickupSlideCloseButtonStyles,
	pickupSlideHeaderContentStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupModalProps } from 'Components/common/pickupFieldCheckout/types';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { trackEvent } from 'Utils/analytics';
import {
	isAreaLocationPickup,
	isPredefinedLocationPickup,
	setIsMapViewUtil,
} from 'Utils/pickupFieldCheckoutScreen';

import { strings } from 'Constants/strings';

const PickupModal = ({
	isMobile = false,
	onSetUserDetails,
	onSetTourUserDetails,
}: TPickupModalProps) => {
	const {
		showPickupSlide,
		setShowPickupSlide,
		setSelectedLocation,
		pickupLocationField,
		isMapView,
		setIsMapView,
		confirmedLocation,
		selectedLocation,
		setSearchQuery,
		setInvalidLocation,
	} = usePickupContext();
	const modalRef = useRef<TModalRef>(null);
	const hasSetInitialLocation = useRef(false);

	useEffect(() => {
		if (showPickupSlide) {
			modalRef?.current?.open();
		} else {
			modalRef?.current?.close();
			hasSetInitialLocation.current = false;
		}
	}, [showPickupSlide]);

	useEffect(() => {
		if (
			confirmedLocation &&
			modalRef?.current?.isOpen &&
			!hasSetInitialLocation.current
		) {
			// Only set the confirmed location once when modal first opens
			// This prevents overriding user's map selections and unnecessary re-renders
			setSelectedLocation(confirmedLocation);
			hasSetInitialLocation.current = true;
		}
	}, [confirmedLocation, modalRef?.current?.isOpen]);

	const handleCloseModal = () => {
		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_SECTION_CLOSED,
			[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
				pickupLocationField,
			)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
			[EVENT.PROPERTY.VIEW]: isMapView
				? EVENT.VIEW.MAP_VIEW
				: EVENT.VIEW.LIST_VIEW,
		});
		setShowPickupSlide(false);
		setSearchQuery('');
		if (isAreaLocationPickup(pickupLocationField)) {
			setIsMapViewUtil(pickupLocationField, true, setIsMapView);
		}
		if (selectedLocation?.invalidLocation) {
			setSelectedLocation(null);
		}
		setInvalidLocation(null);
	};

	return (
		<Box onClick={handleCloseModal} className={pickupModalOverlayStyles}>
			<Modal
				ref={modalRef}
				headerScrollBehavior={false}
				header={
					<Box className={pickupModalHeaderStyles}>
						<Box className={pickupSlideHeaderContentStyles}>
							<Text
								textStyle='heading.regular'
								color='core.grey.900'
							>
								{
									strings.PICKUP_FIELD_CHECKOUT
										.MODAL_POPUP_TITLE
								}
							</Text>
							<Conditional
								if={isAreaLocationPickup(pickupLocationField)}
							>
								<Text
									textStyle='ui.label.small'
									color='color.grey.800'
								>
									{
										strings.PICKUP_FIELD_CHECKOUT
											.PICKUP_AVAILABLE_ANYWHERE
									}
								</Text>
							</Conditional>
						</Box>
						<Box
							className={pickupSlideCloseButtonStyles}
							onClick={handleCloseModal}
						>
							<CloseIcon />
						</Box>
					</Box>
				}
				zIndex={10000}
				contentClassName={pickupModalStyles}
				bodyClassName={pickupModalBodyStyles}
				headerClassName={pickupModalHeaderContainerStyles}
			>
				<Box className={pickupModalRootStyles}>
					<SlideCommonContent
						isMobile={isMobile}
						onSetUserDetails={onSetUserDetails}
						onSetTourUserDetails={onSetTourUserDetails}
					/>
				</Box>
			</Modal>
		</Box>
	);
};

export default PickupModal;
