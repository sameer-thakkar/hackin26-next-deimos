import React, { useState } from 'react';

import { Text } from '@headout/eevee';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

import Conditional from 'Components/common/conditional';
import MapSection from 'Components/common/mapSection';

import { getAddressAsString } from 'Utils/productUtils';

import { LANDMARK_MAP_MARKER_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { Section } from '../details/style';

import { MapOverlay } from './overlay';

type TMapMarker = {
	title: string;
	position: {
		lat: number;
		lng: number;
	};
	icon: {
		iconUrl: string;
		iconSize: [number, number];
		iconAnchor: [number, number];
		tooltipAnchor: [number, number];
	};
};

type THoHoMapSectionProps = {
	product: {
		startLocation: {
			latitude: number;
			longitude: number;
		};
	};
};

export const NewSelectPageMapSection: React.FC<THoHoMapSectionProps> = ({
	product,
}) => {
	const [showMapOverlay, setShowMapOverlay] = useState(false);
	const { latitude, longitude } = product?.startLocation ?? {};
	const address = getAddressAsString(product);

	const handleMapOpen = () => setShowMapOverlay(true);
	const handleMapClose = () => setShowMapOverlay(false);

	const handleOpenGoogleMaps = () => {
		window.open(
			`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
		);
	};

	const mapMarker: TMapMarker = {
		title: address,
		position: { lat: latitude, lng: longitude },
		icon: {
			iconUrl: LANDMARK_MAP_MARKER_URL,
			iconSize: [45, 50],
			iconAnchor: [22, 38],
			tooltipAnchor: [0, 8],
		},
	};

	return (
		<>
			<Conditional if={showMapOverlay}>
				<MapOverlay
					address={address}
					marker={mapMarker}
					onClose={handleMapClose}
					onOpenGoogleMaps={handleOpenGoogleMaps}
				/>
			</Conditional>

			<Conditional if={product?.startLocation}>
				<Divider showDivider={true}>
					<Section
						className='tab-detail-section'
						id='Where'
						data-tab-name='Where'
					>
						<Text
							textStyle='heading.small'
							color='semantic.text.grey.2'
							marginBottom='space.4'
						>
							{strings.PP_HEADING_WHERE}
						</Text>

						<MapSection
							disableTranslate={false}
							latitude={latitude}
							longitude={longitude}
							address={address}
							showMap={false}
							onAddressClick={handleMapOpen}
							isMobile
						/>
					</Section>
				</Divider>
			</Conditional>
		</>
	);
};
