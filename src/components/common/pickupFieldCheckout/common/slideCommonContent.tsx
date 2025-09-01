import { useEffect, useState } from 'react';

import { Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import AreaLocationPicker from 'Components/common/pickupFieldCheckout/common/areaLocationPicker';
import ConfirmLocationContent from 'Components/common/pickupFieldCheckout/common/confirmLocationContent';
import PredefinedLocationPicker from 'Components/common/pickupFieldCheckout/common/predefinedLocationPicker';
import SmartPickupSearch from 'Components/common/pickupFieldCheckout/common/searchContainer';
import { CONFIRMATION_STATE } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupCommonMapHiddenStyles,
	pickupCommonMapStyles,
	pickupConfirmLocationContainerAnimatedStyles,
	pickupSlideContentMobileStyles,
	pickupSlideContentStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupCommonContentProps } from 'Components/common/pickupFieldCheckout/types';

import {
	isAreaLocationPickup,
	isPredefinedLocationPickup,
} from 'Utils/pickupFieldCheckoutScreen';

const SlideCommonContent = ({
	isMobile = false,
	onSetUserDetails,
	onSetTourUserDetails,
}: TPickupCommonContentProps) => {
	const { selectedLocation, hideMap, pickupLocationField } =
		usePickupContext();

	const [confirmationState, setConfirmationState] = useState<
		(typeof CONFIRMATION_STATE)[keyof typeof CONFIRMATION_STATE]
	>(CONFIRMATION_STATE.HIDDEN);

	// The below state is to manage the confirmation content visibility
	// The frozenSelectedLocation is used to keep the selected location frozen during the slide-out animation
	const [shouldRenderConfirmation, setShouldRenderConfirmation] =
		useState(false);
	const [frozenSelectedLocation, setFrozenSelectedLocation] =
		useState(selectedLocation);

	// Prevent scroll and gesture events from propagating to parent SwipeSheet
	const handleContentScroll = (e: React.UIEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	useEffect(() => {
		if (selectedLocation) {
			if (confirmationState === CONFIRMATION_STATE.HIDDEN) {
				setShouldRenderConfirmation(true);
				setConfirmationState(CONFIRMATION_STATE.SLIDING_IN);
				setFrozenSelectedLocation(selectedLocation);
				setTimeout(() => {
					setConfirmationState(CONFIRMATION_STATE.VISIBLE);
				}, 10);
			} else if (confirmationState === CONFIRMATION_STATE.SLIDING_OUT) {
				setShouldRenderConfirmation(true);
				setConfirmationState(CONFIRMATION_STATE.SLIDING_IN);
				setFrozenSelectedLocation(selectedLocation);
				setTimeout(() => {
					setConfirmationState(CONFIRMATION_STATE.VISIBLE);
				}, 10);
			} else if (confirmationState === CONFIRMATION_STATE.VISIBLE) {
				setFrozenSelectedLocation(selectedLocation);
			}
		} else if (
			!selectedLocation &&
			confirmationState !== CONFIRMATION_STATE.HIDDEN
		) {
			setConfirmationState(CONFIRMATION_STATE.SLIDING_OUT);
			setTimeout(() => {
				setShouldRenderConfirmation(false);
				setConfirmationState(CONFIRMATION_STATE.HIDDEN);
				setFrozenSelectedLocation(null);
			}, 300);
		}
	}, [selectedLocation, isMobile, confirmationState]);

	return (
		<Box
			className={
				isMobile
					? pickupSlideContentMobileStyles
					: pickupSlideContentStyles
			}
			onScroll={handleContentScroll}
			onTouchStart={handleTouchStart}
			onTouchMove={handleTouchMove}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
		>
			<Box
				className={
					hideMap
						? pickupCommonMapHiddenStyles
						: pickupCommonMapStyles
				}
			>
				<Conditional
					if={isPredefinedLocationPickup(pickupLocationField)}
				>
					<PredefinedLocationPicker
						predefinedLocations={
							pickupLocationField?.locationConfig
								?.predefinedLocations ?? []
						}
					/>
				</Conditional>
				<Conditional if={isAreaLocationPickup(pickupLocationField)}>
					<AreaLocationPicker
						boundaries={
							pickupLocationField?.locationConfig?.boundaries ??
							[]
						}
					/>
				</Conditional>
			</Box>
			<SmartPickupSearch isMobile={isMobile} />
			<Conditional if={shouldRenderConfirmation}>
				<Box
					className={pickupConfirmLocationContainerAnimatedStyles}
					data-slide-in={confirmationState === 'visible'}
					data-slide-out={confirmationState === 'sliding-out'}
					data-map-open={!hideMap}
				>
					<ConfirmLocationContent
						isMobile={isMobile}
						onSetUserDetails={onSetUserDetails}
						onSetTourUserDetails={onSetTourUserDetails}
						overrideSelectedLocation={
							confirmationState === 'sliding-out'
								? frozenSelectedLocation
								: undefined
						}
					/>
				</Box>
			</Conditional>
		</Box>
	);
};

export default SlideCommonContent;
