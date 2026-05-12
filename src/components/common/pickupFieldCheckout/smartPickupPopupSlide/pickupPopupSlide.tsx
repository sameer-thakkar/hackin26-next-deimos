import { useEffect, useRef } from 'react';

import { Box, Swipesheet, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import SlideCommonContent from 'Components/common/pickupFieldCheckout/common/slideCommonContent';
import { EVENT } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupSlideCloseButtonStyles,
	pickupSlideHeaderContentStyles,
	pickupSlideHeaderStyles,
	pickupSwipeSheetContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupPopupSlideProps } from 'Components/common/pickupFieldCheckout/types';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { usePickupBodyScrollLock } from 'Hooks/usePickupBodyScrollLock';
import { trackEvent } from 'Utils/analytics';
import {
	isAreaLocationPickup,
	isPredefinedLocationPickup,
	setIsMapViewUtil,
} from 'Utils/pickupFieldCheckoutScreen';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const PickupPopupSlide = ({
	isMobile = false,
	onSetUserDetails,
	onSetTourUserDetails,
}: TPickupPopupSlideProps) => {
	const intl = useIntlAdapter();
	const {
		showPickupSlide,
		isMapView,
		setShowPickupSlide,
		setSelectedLocation,
		pickupLocationField,
		confirmedLocation,
		setIsMapView,
		setSearchQuery,
		searchInputRef,
		setWasMapView,
		selectedLocation,
		setInvalidLocation,
	} = usePickupContext();
	const contentWrapperRef = useRef<HTMLDivElement>(null);
	const mainSwipeSheetContainerRef = useRef<HTMLDivElement>(null);

	// Prevent background scrolling when SwipeSheet is open (pickups only)
	usePickupBodyScrollLock(showPickupSlide);

	const handleSwipeSheetOpen = (bool: boolean) => {
		if (!bool) {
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
				setIsMapViewUtil(
					pickupLocationField,
					true,
					setIsMapView,
					setWasMapView,
				);
			}
			if (selectedLocation?.invalidLocation) {
				setSelectedLocation(null);
			}
			setInvalidLocation(null);
		}
	};

	// Prevent scroll events from propagating to parent SwipeSheet
	const handleContentScroll = (e: React.UIEvent<HTMLDivElement>) => {
		e.stopPropagation();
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
						onScroll={handleContentScroll}
						onTouchStartCapture={e => {
							if (
								searchInputRef?.current &&
								document.activeElement ===
									searchInputRef.current &&
								e.target !== searchInputRef.current
							) {
								searchInputRef.current.blur();
							}
						}}
						onMouseDownCapture={e => {
							if (
								searchInputRef?.current &&
								document.activeElement ===
									searchInputRef.current &&
								e.target !== searchInputRef.current
							) {
								searchInputRef.current.blur();
							}
						}}
					>
						<Box className={pickupSlideHeaderStyles}>
							<Box className={pickupSlideHeaderContentStyles}>
								<Text
									textStyle='subheading.large'
									color='core.grey.800'
								>
									{intl.t(
										'PICKUP_FIELD_CHECKOUT.MODAL_POPUP_TITLE',
									)}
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
										{intl.t(
											'PICKUP_FIELD_CHECKOUT.PICKUP_AVAILABLE_ANYWHERE',
										)}
									</Text>
								</Conditional>
							</Box>

							<Box
								className={pickupSlideCloseButtonStyles}
								onClick={() => {
									handleSwipeSheetOpen(false);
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
