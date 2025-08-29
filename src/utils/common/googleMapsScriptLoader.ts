import React from 'react';

import embedScript from 'Components/common/embedScript';

// Define available libraries that can be loaded
export const GOOGLE_MAPS_LIBRARIES = {
	PLACES: 'places' as const,
	MAPS: 'maps' as const,
	MARKER: 'marker' as const,
	ROUTES: 'routes' as const,
	GEOCODING: 'geocoding' as const,
} as const;

let isScriptLoaded = false;

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!;
const GOOGLE_LIBRARIES_PARAM = `&libraries=${Object.values(
	GOOGLE_MAPS_LIBRARIES,
).join(',')}`;
const GOOGLE_SCRIPT_URL = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}${GOOGLE_LIBRARIES_PARAM}&callback=Function.prototype`;

/**
 * Hook to load Google Maps script
 * @param libraries - The libraries to load.
 * @returns The loading state and error.
 */
export const useGoogleMapsScript = () => {
	const [isLoaded, setIsLoaded] = React.useState(isScriptLoaded);
	const [error, setError] = React.useState<Error | null>(null);

	React.useEffect(() => {
		if (isScriptLoaded) {
			setIsLoaded(true);
			return;
		}

		const loadScript = () => {
			try {
				embedScript({
					id: 'headout-google-maps-script',
					type: 'text/javascript',
					scriptAsync: true,
					isServer: typeof window === 'undefined',
					scriptSrc: GOOGLE_SCRIPT_URL,
					callback: () => {
						isScriptLoaded = true;
						setIsLoaded(true);
					},
				});
			} catch (err) {
				setError(
					err instanceof Error
						? err
						: new Error('Failed to load Google Maps script'),
				);
			}
		};

		loadScript();
	}, []);

	return { isLoaded, error };
};

/**
 * Utility function to load Google Maps script (for non-React usage)
 * @param libraries - The libraries to load.
 * @returns The loading state and error.
 */
export const loadGoogleMapsScript = () => {
	if (isScriptLoaded) return;

	embedScript({
		id: 'headout-google-maps-script',
		type: 'text/javascript',
		scriptAsync: true,
		isServer: typeof window === 'undefined',
		scriptSrc: GOOGLE_SCRIPT_URL,
		callback: () => {
			isScriptLoaded = true;
		},
	});
};
