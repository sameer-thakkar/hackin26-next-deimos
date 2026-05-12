import { useEffect, useState } from 'react';

import { Box, Icon, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import LocationFilled from '@headout/onix/web/ui/fill/LocationFilled';
import LocationPinFilled from '@headout/onix/web/ui/fill/LocationPinFilled';

import {
	ellipsisTextStyles,
	pickupResultIconStyles,
	pickupResultItemContentStyles,
	pickupResultItemDetailsStyles,
	pickupResultItemLoadingStyles,
	pickupResultItemPickupAvailableStyles,
	pickupResultItemSlideInStyles,
	pickupResultItemStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupSearchResultItemProps } from 'Components/common/pickupFieldCheckout/types';
import RenderOneOf from 'Components/common/renderOneOf';
import SkeletonLoader from 'Components/common/skeletonLoader';

import LocationStarFilled from 'Assets/svg/LocationStarFilled';
import LocationTickFilled from 'Assets/svg/LocationTickFilled';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const PickupSearchResultItem = ({
	id,
	mainText,
	secondaryText,
	onClick,
	isMobile,
	activeItem,
	handleHoldStart,
	handleHoldEnd,
	showPickupAvailable = false,
	selected = false,
	distance = null,
	fetchingDistanceMatrix = false,
	isPredefinedLocation = false,
	searchQuery,
	shouldAnimate = false,
	isInitialModalOpen = true,
	setIsInitialModalOpen,
}: TPickupSearchResultItemProps) => {
	const intl = useIntlAdapter();
	const [isAnimated, setIsAnimated] = useState(false);

	useEffect(() => {
		if (shouldAnimate && isPredefinedLocation) {
			const delay = isInitialModalOpen ? 300 : 0;
			const timeoutId = setTimeout(() => {
				setIsAnimated(true);
				// Set to false after first animation so subsequent toggles have no delay
				if (isInitialModalOpen && setIsInitialModalOpen) {
					setIsInitialModalOpen(false);
				}
			}, delay);
			return () => clearTimeout(timeoutId);
		} else {
			setIsAnimated(false);
		}
	}, [
		shouldAnimate,
		isPredefinedLocation,
		isInitialModalOpen,
		setIsInitialModalOpen,
	]);

	const containerStyles =
		shouldAnimate && isPredefinedLocation
			? pickupResultItemSlideInStyles
			: pickupResultItemStyles;

	const renderPickupAvailableOrDistance = () => {
		if (distance && !fetchingDistanceMatrix) {
			return (
				<Box className={pickupResultItemPickupAvailableStyles}>
					<Text
						textStyle='ui.label.small.heavy'
						color={selected ? 'core.purps.700' : 'core.candy.600'}
					>
						{distance}
					</Text>
				</Box>
			);
		}

		if (fetchingDistanceMatrix) {
			return (
				<Box className={pickupResultItemPickupAvailableStyles}>
					<Box className={pickupResultItemLoadingStyles}>
						<SkeletonLoader
							width='60px'
							height='16px'
							borderRadius='4px'
						/>
					</Box>
				</Box>
			);
		}

		if (showPickupAvailable && !distance) {
			return (
				<Conditional
					if={isPredefinedLocation && searchQuery?.trim().length > 0}
				>
					<Box
						className={pickupResultItemPickupAvailableStyles}
						data-selected={selected}
					>
						<Icon
							svg={LocationPinFilled}
							height={14}
							width={14}
						></Icon>
						<Text textStyle='ui.label.small.heavy'>
							{intl.t('PICKUP_FIELD_CHECKOUT.PICKUP_AVAILABLE')}
						</Text>
					</Box>
				</Conditional>
			);
		}

		return null;
	};

	return (
		<Box key={id} className={containerStyles} data-animated={isAnimated}>
			<Box
				className={pickupResultItemContentStyles}
				onTouchStart={() => handleHoldStart(id)}
				onTouchEnd={handleHoldEnd}
				onTouchCancel={handleHoldEnd}
				onMouseDown={() => handleHoldStart(id)}
				onMouseUp={handleHoldEnd}
				onMouseLeave={handleHoldEnd}
				onClick={onClick}
				data-active={activeItem === id}
				data-selected={selected}
			>
				<Box
					className={pickupResultIconStyles}
					data-selected={selected}
					data-id='icon-container'
				>
					<RenderOneOf positionalConditions={[selected, !selected]}>
						<Icon svg={LocationTickFilled} height={24} width={24} />
						<RenderOneOf
							positionalConditions={[
								isPredefinedLocation,
								!isPredefinedLocation,
							]}
						>
							<Icon
								svg={LocationStarFilled}
								height={24}
								width={24}
							/>
							<Icon svg={LocationFilled} height={24} width={24} />
						</RenderOneOf>
					</RenderOneOf>
				</Box>
				<Box className={pickupResultItemDetailsStyles}>
					<Text
						textStyle='heading.small'
						color={selected ? 'core.purps.700' : 'core.grey.900'}
						className={ellipsisTextStyles}
					>
						{mainText}
					</Text>
					<Text
						textStyle='ui.label.small'
						color={selected ? 'core.purps.700' : 'core.grey.700'}
						className={ellipsisTextStyles}
					>
						{secondaryText}
					</Text>
					<Conditional if={isMobile}>
						{renderPickupAvailableOrDistance()}
					</Conditional>
				</Box>
				<Conditional if={!isMobile}>
					{renderPickupAvailableOrDistance()}
				</Conditional>
			</Box>
		</Box>
	);
};

export default PickupSearchResultItem;
