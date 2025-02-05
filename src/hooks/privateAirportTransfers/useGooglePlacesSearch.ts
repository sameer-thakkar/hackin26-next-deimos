import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import usePlacesAutoComplete, { getGeocode } from 'use-places-autocomplete';

import embedScript from 'Components/common/embedScript';

import {
	getCityDisplayName,
	getTourCountryCode,
	getTourCountryDisplayName,
} from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';

let isScriptLoaded = false;

const loadGoogleMapsScript = () => {
	if (isScriptLoaded) return;

	embedScript({
		id: 'GOOGLE_MAPS_PLACES_API_SCRIPT',
		type: 'text/javascript',
		scriptAsync: true,
		isServer: typeof window === 'undefined',
		scriptSrc: `https://maps.googleapis.com/maps/api/js?key=AIzaSyDmOJgfEgxQ_YCs6kkyrkaowzbf86AwnDU&libraries=places&callback=Function.prototype`,
		callback: () => (isScriptLoaded = true),
	});
};

loadGoogleMapsScript();

export const useGooglePlacesSearch = () => {
	const router = useRouter();

	const tourId = router.query.id as string;

	const bounds = useProductCityBounds(tourId);

	const countryCode = useSelector(state =>
		getTourCountryCode(getProduct(state, tourId)),
	);

	const {
		ready,
		value,
		suggestions: { data, loading, status },
		setValue,
		clearSuggestions,
	} = usePlacesAutoComplete({
		initOnMount: !!bounds,
		requestOptions: {
			componentRestrictions: { country: countryCode },
			locationRestriction: bounds,
		},
		debounce: 300,
	});

	const hasNoResults = status === 'ZERO_RESULTS';

	return {
		hasNoResults,
		isLoading: !ready || loading,
		query: value,
		setQuery: setValue,
		clearSuggestions,
		suggestionsData: data,
	};
};

const BOUNDS_PADDING_IN_KM = 50;

const useProductCityBounds = (tourId: string) => {
	const { cityName, countryName } = useSelector(state =>
		getCityAndCountryDisplayName(state, tourId),
	);

	const [bounds, setBounds] = useState<google.maps.LatLngBounds>();

	useEffect(() => {
		if (!cityName || !countryName) return;

		if (!window.google?.maps) return;

		getGeocode({ address: `${cityName}, ${countryName}` }).then(results => {
			const { geometry } = results[0];
			const { viewport, bounds } = geometry;

			if (bounds) {
				const extendedBounds = extendBounds(
					bounds,
					BOUNDS_PADDING_IN_KM,
				);
				setBounds(extendedBounds);
				return;
			}

			const ne = viewport.getNorthEast();
			const sw = viewport.getSouthWest();

			const generatedBounds = new google.maps.LatLngBounds(sw, ne);

			const extendedBounds = extendBounds(
				generatedBounds,
				BOUNDS_PADDING_IN_KM,
			);

			setBounds(extendedBounds);
		});
		// isScriptLoaded is a dependency because we want window.google and window.google.maps to be defined
	}, [cityName, countryName, isScriptLoaded]);

	return bounds;
};

const getCityAndCountryDisplayName = (
	state: RootStateOrAny,
	tourId: string,
) => {
	const product = getProduct(state, tourId);

	const countryName = getTourCountryDisplayName(product);
	const cityName = getCityDisplayName(product);
	return {
		countryName,
		cityName,
	};
};

function extendBounds(bounds: google.maps.LatLngBounds, kilometers: number) {
	function kmToLat(km: number) {
		return km / 111;
	}

	function kmToLng(km: number, latitude: number) {
		return km / (111 * Math.cos(latitude * (Math.PI / 180)));
	}

	// Get the NE and SW points of the bounds
	const ne = bounds.getNorthEast();
	const sw = bounds.getSouthWest();

	// Calculate the new latitude/longitude
	const newNorth = ne.lat() + kmToLat(kilometers);
	const newEast = ne.lng() + kmToLng(kilometers, ne.lat());
	const newSouth = sw.lat() - kmToLat(kilometers);
	const newWest = sw.lng() - kmToLng(kilometers, sw.lat());

	const extendedBounds = new google.maps.LatLngBounds(
		new google.maps.LatLng(newSouth, newWest),
		new google.maps.LatLng(newNorth, newEast),
	);

	return extendedBounds;
}
