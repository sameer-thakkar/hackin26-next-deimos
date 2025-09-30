import { Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import { AreaLocationPicker } from 'Components/common/pickupFieldCheckout/common/areaLocationPicker';
import { PredefinedLocationPicker } from 'Components/common/pickupFieldCheckout/common/predefinedLocationPicker';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupCommonMapHiddenStyles,
	pickupCommonMapStyles,
} from 'Components/common/pickupFieldCheckout/styles';

import {
	isAreaLocationPickup,
	isPredefinedLocationPickup,
	shouldNotRenderMapUtil,
} from 'Utils/pickupFieldCheckoutScreen';

const MapContainer = () => {
	const { isMapView, pickupLocationField, isSearching, setIsSearching } =
		usePickupContext();
	const shouldRenderMap = !shouldNotRenderMapUtil(pickupLocationField);

	const handleMapClick = () => {
		if (isSearching) {
			setIsSearching(false);
		}
	};

	return (
		<Conditional if={shouldRenderMap}>
			<Box
				className={
					!isMapView
						? pickupCommonMapHiddenStyles
						: pickupCommonMapStyles
				}
				onClick={handleMapClick}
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
		</Conditional>
	);
};

export default MapContainer;
