import { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';

import { COLORS } from '@headout/fresh-aer';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { MapContainer } from './styles';
import { TRouteMap } from './types';
import { getLeafletMapMarkers } from './utils';

const RouteMap = (props: TRouteMap) => {
	const {
		routeSectionsData,
		routeMapData,
		isMobile,
		routeName,
		sectionName,
	} = props;
	const LeafletMap = useMemo(
		() =>
			dynamic(() => import('@headout/aer/src/molecules/LeafletMap'), {
				ssr: false,
			}),
		[],
	);
	const {
		itineraryRoute: {
			polyline = '',
			polylineColor = COLORS.BRAND_COLORS.PURPS,
		} = {},
	} = routeMapData || {};

	const markers = useMemo(
		() =>
			getLeafletMapMarkers({
				itinerary: routeSectionsData,
				sectionName: sectionName,
				itineraryName: routeName,
			}) ?? [],
		[routeSectionsData],
	);

	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.ITINERARY.MAP_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
		});
	}, [routeName, sectionName]);

	if (!polyline) return <MapContainer />;
	return (
		<MapContainer key={polyline}>
			<LeafletMap
				lines={[
					{
						path: polyline,
						options: {
							color: polylineColor,
							lineJoin: 'round',
						},
					},
				]}
				markers={markers}
				minZoomLevel={isMobile ? 8 : 10}
				maxZoomLevel={18}
				showZoomControls={true}
				mapTiles={
					'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
				}
			/>
		</MapContainer>
	);
};

export default RouteMap;
