import { useEffect, useState } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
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
				setBounds(bounds);
				return;
			}

			const ne = viewport.getNorthEast();
			const sw = viewport.getSouthWest();

			const generatedBounds = new google.maps.LatLngBounds(sw, ne);

			setBounds(generatedBounds);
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
