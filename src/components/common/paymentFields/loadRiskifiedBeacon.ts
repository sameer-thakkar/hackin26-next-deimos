import EmbedScript from 'Components/common/embedScript';

import { sendCoralogixLog } from 'Utils/coralogix/log';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

const RISKIFIED_BEACON_SCRIPT_ID = 'riskified-beacon-script';
const STORE_DOMAIN = 'www.headout.com';

/**
 * Utility function to load Riskified beacon script
 * @param sessionId - The unique session identifier (max 100 characters)
 * @param onLoad - Callback function to execute when script loads successfully
 * @param onError - Optional callback function to execute when script fails to load
 * @returns Cleanup function to remove the script from DOM
 */
export const loadRiskifiedBeacon = ({
	sessionId,
	onLoad,
	onError,
}: {
	sessionId: string;
	onLoad?: () => void;
	onError?: (error?: string | Event) => void;
}): (() => void) => {
	// Check if we're in browser environment or sessionId is not available
	if (typeof window === 'undefined' || !sessionId) {
		return () => {};
	}

	// Validate sessionId length (max 100 characters as per Riskified requirements)
	if (sessionId.length > 100) {
		// Log the error to Coralogix
		sendCoralogixLog({
			title: 'Riskified Beacon: Session ID exceeds character limit',
			severity: LOG_LEVELS.ERROR as any,
			metaData: {
				sessionIdLength: sessionId.length,
				sessionId: sessionId.substring(0, 50) + '...', // Log first 50 chars for debugging
				maxAllowedLength: 100,
			},
			category: LOG_CATEGORIES.CLIENT_EXCEPTION,
		});

		onError?.('Riskified Beacon: Session ID exceeds character limit');
		return () => {};
	}

	// Check if script is already loaded
	if ((window as any).riskifiedBeaconLoaded) {
		onLoad?.();
		return () => {}; // Return empty cleanup function
	}

	// Check if script is already being loaded by ID
	const existingScript = document.getElementById(RISKIFIED_BEACON_SCRIPT_ID);

	if (existingScript) {
		// Script is already being loaded, add our callback to the existing onload
		const scriptElement = existingScript as HTMLScriptElement;
		const originalOnload = scriptElement.onload;
		scriptElement.onload = (event: Event) => {
			originalOnload?.call(scriptElement, event);
			onLoad?.();
		};

		return () => {
			// Cleanup: restore original onload handler
			if (scriptElement.onload) {
				scriptElement.onload = originalOnload;
			}
		};
	}

	// Create the Riskified beacon URL
	const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
	const beaconUrl = `${protocol}//beacon.riskified.com?shop=${STORE_DOMAIN}&sid=${sessionId}`;

	// Use EmbedScript to load the script
	const script = EmbedScript({
		id: RISKIFIED_BEACON_SCRIPT_ID,
		scriptSrc: beaconUrl,
		scriptAsync: true,
		isServer: false,
		callback: () => {
			// Mark as loaded to prevent duplicate loading
			(window as any).riskifiedBeaconLoaded = true;
			onLoad?.();
		},
		onError: onError,
	});

	// Return cleanup function
	return () => {
		// Check if we're in browser environment
		if (typeof window === 'undefined') {
			return;
		}

		// EmbedScript returns HTMLScriptElement on client-side, string on server-side
		if (
			script &&
			typeof script !== 'string' &&
			document.body.contains(script)
		) {
			document.body.removeChild(script);
			// Reset the loaded flag when script is removed
			delete (window as any).riskifiedBeaconLoaded;
		}
	};
};
