import React, { useRef } from 'react';
import dynamic from 'next/dynamic';

import type { MapMarker } from '@headout/aer/src/molecules/LeafletMap/map';
import { Icon } from '@headout/eevee';
import Bus from '@headout/onix/web/ui/stroke/Bus';
import Location from '@headout/onix/web/ui/stroke/Location';
import ExternalLink from '@headout/onix/web/ui/stroke/miscellaneous/ExternalLink';
import Parking from '@headout/onix/web/ui/stroke/Parking';
import Train from '@headout/onix/web/ui/stroke/Train';
import { css } from '@headout/pixie/css';

import { ICONS } from 'Containers/common/Itinerary/Map/constants';
import type { TMapController } from 'Containers/common/Itinerary/Map/interface';

import Reset from 'Assets/svg/reset';

import { trackEvent } from 'Utils/analytics';
import { getGMapDirectionsUrl, getGMapUrl } from 'Utils/collectionsUtils';
import { generateUniqueClassName } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { MARKER_PIN } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import Conditional from '../conditional';

import {
	StyledAddress,
	StyledContainer,
	StyledInfoContainer,
	StyledInfoHeading,
	StyledInfoIconBadge,
	StyledInfoItem,
	StyledInfoText,
	StyledLocationTabs,
	StyledMapContainer,
	StyledResetButton,
} from './styles';
import type { TPoiMapProps, TTOptions } from './types';

const LeafletMap = dynamic(
	() => import('@headout/aer/src/molecules/LeafletMap'),
	{
		ssr: false,
	},
);
const PoiMap = ({ transportationOptions, location, poiName }: TPoiMapProps) => {
	const activeMarker = useRef<HTMLElement | null>(null);
	const mapContainerRef = useRef<HTMLDivElement | null>(null);
	const mapController = useRef<TMapController | null>(null);
	const isDesktop = PlatformUtils.isDesktop();

	const TRANSPORTATION_OPTIONS: TTOptions = {
		BY_BUS: {
			icon: <Icon svg={Bus} />,
			enHeading: COLLECTION_PAGE.BUS_STOP,
			heading: strings.NEAREST_BUS_STOP,
			key: 'BY_BUS',
			pinUrl: MARKER_PIN.BY_BUS,
		},
		BY_METRO: {
			icon: <Icon svg={Train} />,
			enHeading: COLLECTION_PAGE.METRO_STATION,
			heading: strings.NEAREST_METRO_STATION,
			key: 'BY_METRO',
			pinUrl: MARKER_PIN.BY_METRO,
		},
		BY_TRAM: {
			icon: <Icon svg={Train} />,
			enHeading: COLLECTION_PAGE.TRAM_STATION,
			heading: strings.NEAREST_TRAM_STATION,
			key: 'BY_TRAM',
			pinUrl: MARKER_PIN.BY_TRAM,
		},
		BY_TRAIN: {
			icon: <Icon svg={Train} />,
			enHeading: COLLECTION_PAGE.TRAIN_STATION,
			heading: strings.NEAREST_TRAIN_STATION,
			key: 'BY_TRAIN',
			pinUrl: MARKER_PIN.BY_TRAIN,
		},
		BY_CAR: {
			icon: <Icon svg={Parking} />,
			enHeading: COLLECTION_PAGE.PARKING,
			heading: strings.NEAREST_PARKING,
			key: 'BY_CAR',
			pinUrl: MARKER_PIN.BY_CAR,
		},
	};
	const filteredTransportationOptions = transportationOptions
		.filter(
			(option: any) =>
				option.nearestStopLatitude &&
				option.nearestStopLongitude &&
				TRANSPORTATION_OPTIONS[option?.modeOfTransport],
		)
		.sort((a: any, b: any) => {
			const aIndex = Object.values(TRANSPORTATION_OPTIONS).findIndex(
				option => option.key === a.modeOfTransport,
			);
			const bIndex = Object.values(TRANSPORTATION_OPTIONS).findIndex(
				option => option.key === b.modeOfTransport,
			);
			return aIndex - bIndex;
		});
	const markers: MapMarker[] = filteredTransportationOptions.map(
		(option: any) => ({
			title: option.nearestStop,
			position: {
				lat: option.nearestStopLatitude,
				lng: option.nearestStopLongitude,
			},
			stickyTitleVisibilityLevel: 16,
			icon: {
				iconUrl:
					TRANSPORTATION_OPTIONS[option?.modeOfTransport]?.pinUrl ||
					'https://cdn-imgix-open.headout.com/itinerary/map/default-pin-v2.svg',
				iconSize: [45, 50],
				iconAnchor: [22, 38],
				tooltipAnchor: [0, 8],
				className:
					'marker-icon ' +
					generateUniqueClassName(
						`${option.nearestStopLatitude}${option.nearestStopLongitude}`,
					),
			},
		}),
	);
	markers.push({
		title: poiName,
		position: {
			lat: location.latitude,
			lng: location.longitude,
		},
		stickyTitleVisibilityLevel: 16,
		icon: {
			iconUrl: ICONS.PASS_BY,
			iconSize: [45, 50],
			iconAnchor: [22, 38],
			tooltipAnchor: [0, 8],
			className: generateUniqueClassName(
				`${location.latitude}${location.longitude}`,
			),
		},
	});

	const generateGmapDirUrl = ({
		startLat,
		startLng,
	}: {
		startLat: number;
		startLng: number;
	}) => {
		const startCoords = {
			latitude: startLat,
			longitude: startLng,
		};
		const endCoords = {
			latitude: location.latitude,
			longitude: location.longitude,
		};
		return getGMapDirectionsUrl(startCoords, endCoords);
	};
	const flyToCoord = (lat: number, lng: number, zoom: number) => {
		const markerCoords = {
			lat,
			lng,
		};
		mapController.current?.map?.flyTo(markerCoords, zoom);
	};
	const handleAddressMouseHover = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.MAP_PIN_HIGHLIGHTED,
			[ANALYTICS_PROPERTIES.RANKING]: 1,
			[ANALYTICS_PROPERTIES.PIN_TYPE]: COLLECTION_PAGE.ADDRESS,
		});
		flyToCoord(location.latitude, location.longitude, 16);
	};
	const handleFlyToCoord = (
		lat: number,
		lng: number,
		eventObj: { index: number; pinType: string },
	) => {
		if (!mapContainerRef.current) return;

		const className = generateUniqueClassName(`${lat}${lng}`);
		const markerEl = mapContainerRef.current.querySelector(
			`.${className}`,
		) as HTMLElement;

		if (markerEl) {
			markerEl.focus();
			activeMarker.current = markerEl;
		}
		const zoom = 16;
		trackEvent({
			eventName: ANALYTICS_EVENTS.MAP_PIN_HIGHLIGHTED,
			[ANALYTICS_PROPERTIES.RANKING]: eventObj.index + 2,
			[ANALYTICS_PROPERTIES.PIN_TYPE]: eventObj.pinType,
		});
		flyToCoord(lat, lng, zoom);
	};
	const handleMouseLeave = () => {
		mapController.current?.reset();
		if (!activeMarker.current) return;
		activeMarker.current.blur();
	};
	const trackGmapDirectionsClick = ({
		index,
		pinType,
	}: {
		index: number;
		pinType: string;
	}) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.MAP_LINK_CLICKED,
			[ANALYTICS_PROPERTIES.RANKING]: index + 2,
			[ANALYTICS_PROPERTIES.PIN_TYPE]: pinType,
		});
	};

	return (
		<StyledContainer>
			<StyledLocationTabs>
				<StyledAddress
					$isDesktop={isDesktop}
					href={getGMapUrl({
						latitude: location.latitude,
						longitude: location.longitude,
					})}
					target='_blank'
					rel='noreferrer noopener'
					onClick={() =>
						trackGmapDirectionsClick({
							index: 1,
							pinType: COLLECTION_PAGE.ADDRESS,
						})
					}
					onMouseEnter={handleAddressMouseHover}
					onMouseLeave={handleMouseLeave}
				>
					<StyledInfoIconBadge badgeColor={colors.PURPS_LEVEL[10]}>
						<Icon
							svg={Location}
							className={css({
								color: 'semantic.text.primary',
							})}
						/>
					</StyledInfoIconBadge>
					<StyledInfoContainer>
						<StyledInfoHeading>{strings.ADDRESS}</StyledInfoHeading>
						<StyledInfoText>
							{location.address}
							<Icon
								svg={ExternalLink}
								width={16}
								className={css({
									alignSelf: 'start',
									color: 'semantic.text.primary',
								})}
							/>
						</StyledInfoText>
					</StyledInfoContainer>
				</StyledAddress>
				{filteredTransportationOptions.map(
					(
						{
							modeOfTransport,
							nearestStop,
							nearestStopLatitude,
							nearestStopLongitude,
						}: {
							modeOfTransport: string;
							nearestStop: string;
							nearestStopLatitude: number;
							nearestStopLongitude: number;
						},
						index,
					) =>
						TRANSPORTATION_OPTIONS[modeOfTransport] && (
							<StyledInfoItem
								$isDesktop={isDesktop}
								key={
									TRANSPORTATION_OPTIONS[modeOfTransport]
										.enHeading
								}
								href={generateGmapDirUrl({
									startLat: nearestStopLatitude,
									startLng: nearestStopLongitude,
								})}
								onClick={() =>
									trackGmapDirectionsClick({
										index,
										pinType:
											TRANSPORTATION_OPTIONS[
												modeOfTransport
											].enHeading,
									})
								}
								target='_blank'
								rel='noreferrer noopener'
								onMouseEnter={() =>
									handleFlyToCoord(
										nearestStopLatitude,
										nearestStopLongitude,
										{
											index,
											pinType:
												TRANSPORTATION_OPTIONS[
													modeOfTransport
												].enHeading,
										},
									)
								}
								onMouseLeave={handleMouseLeave}
							>
								<StyledInfoIconBadge>
									{
										TRANSPORTATION_OPTIONS[modeOfTransport]
											.icon
									}
								</StyledInfoIconBadge>
								<StyledInfoContainer>
									<StyledInfoHeading>
										{
											TRANSPORTATION_OPTIONS[
												modeOfTransport
											].heading
										}
									</StyledInfoHeading>
									<StyledInfoText>
										{nearestStop}
										<Icon
											svg={ExternalLink}
											width={16}
											className={css({
												alignSelf: 'start',
												color: 'semantic.text.primary',
											})}
										/>
									</StyledInfoText>
								</StyledInfoContainer>
							</StyledInfoItem>
						),
				)}
			</StyledLocationTabs>
			<Conditional if={isDesktop}>
				<StyledMapContainer ref={mapContainerRef}>
					<LeafletMap
						maxZoomLevel={16}
						minZoomLevel={8}
						showZoomControls={'bottomright'}
						markers={markers}
						onMapLoad={(map, reset, calculateBounds) => {
							if (
								map &&
								reset &&
								mapController &&
								!mapController?.current
							) {
								mapController.current = {
									map,
									reset,
									calculateBounds,
								};
							}
						}}
						onMapUnload={() => {
							if (mapController && mapController.current)
								mapController.current = null;
						}}
					/>
					<StyledResetButton
						onClick={e => {
							e.stopPropagation();
							mapController.current?.reset();
						}}
					>
						<Reset />
					</StyledResetButton>
				</StyledMapContainer>
			</Conditional>
		</StyledContainer>
	);
};

export default PoiMap;
