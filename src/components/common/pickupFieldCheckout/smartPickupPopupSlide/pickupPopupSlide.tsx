import { useEffect, useRef } from 'react';

import { Box, Swipesheet, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import SlideCommonContent from 'Components/common/pickupFieldCheckout/common/slideCommonContent';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupSlideCloseButtonStyles,
	pickupSlideHeaderContentStyles,
	pickupSlideHeaderStyles,
	pickupSwipeSheetContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupPopupSlideProps } from 'Components/common/pickupFieldCheckout/types';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { isAreaLocationPickup } from 'Utils/pickupFieldCheckoutScreen';

import { strings } from 'Constants/strings';

const PickupPopupSlide = ({
	isMobile = false,
	onSetUserDetails,
	onSetTourUserDetails,
}: TPickupPopupSlideProps) => {
	const {
		showPickupSlide,
		setShowPickupSlide,
		setSelectedLocation,
		pickupLocationField,
		confirmedLocation,
		setHideMap,
	} = usePickupContext();
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const mainSwipeSheetContainerRef = useRef<HTMLDivElement>(null);

	// Prevent background scrolling when SwipeSheet is open
	useBodyScrollLock(showPickupSlide);

	const handleSwipeSheetOpen = (bool: boolean) => {
		if (!bool) {
			setShowPickupSlide(false);
		}
	};

	useEffect(() => {
		if (confirmedLocation && showPickupSlide) {
			setSelectedLocation(confirmedLocation);
		}
	}, [confirmedLocation, showPickupSlide]);

	return (
		<Swipesheet.Root
			open={showPickupSlide}
			setOpen={handleSwipeSheetOpen}
			variant='fullscreen'
			container={document?.body}
			drag
			scrollingContainerRef={mainSwipeSheetContainerRef}
		>
			<Swipesheet.Portal>
				<Swipesheet.Overlay />
				<Swipesheet.Content contentWrapperRef={contentWrapperRef}>
					<div
						className={pickupSwipeSheetContainerStyles}
						ref={mainSwipeSheetContainerRef}
					>
						<Box className={pickupSlideHeaderStyles}>
							<Box className={pickupSlideHeaderContentStyles}>
								<Text
									textStyle='subheading.large'
									color='core.grey.800'
								>
									{
										strings.PICKUP_FIELD_CHECKOUT
											.MODAL_POPUP_TITLE
									}
								</Text>
								<Conditional
									if={isAreaLocationPickup(
										pickupLocationField,
									)}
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
								onClick={() => {
									handleSwipeSheetOpen(false);
									if (
										isAreaLocationPickup(
											pickupLocationField,
										)
									) {
										setHideMap(false);
									}
								}}
							>
								<CloseIcon />
							</Box>
						</Box>
						<SlideCommonContent
							isMobile={isMobile}
							onSetUserDetails={onSetUserDetails}
							onSetTourUserDetails={onSetTourUserDetails}
						/>
					</div>
				</Swipesheet.Content>
			</Swipesheet.Portal>
		</Swipesheet.Root>
	);
};

export default PickupPopupSlide;
