import { useEffect, useState } from 'react';

const useSessionToken = (
	isLoaded: boolean,
	trigger: boolean,
): [
	google.maps.places.AutocompleteSessionToken | null,
	(token: google.maps.places.AutocompleteSessionToken | null) => void,
] => {
	const [sessionToken, setSessionToken] =
		useState<google.maps.places.AutocompleteSessionToken | null>(null);

	useEffect(() => {
		if (isLoaded && !sessionToken) {
			setSessionToken(new google.maps.places.AutocompleteSessionToken());
		}
	}, [isLoaded, sessionToken, trigger]);

	return [sessionToken, setSessionToken];
};

export default useSessionToken;
