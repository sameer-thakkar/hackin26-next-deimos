import EmbedScript from 'Components/common/embedScript';

const CHECKOUT_WEB_COMPONENTS_SCRIPT_ID = 'checkout-web-components-script';

/**
 * Utility function to load Checkout Flows Web Components script using EmbedScript
 * @param onLoad - Callback function to execute when script loads successfully
 * @param onError - Optional callback function to execute when script fails to load
 * @returns Cleanup function to remove the script from DOM
 */
export const loadCheckoutFlowWebComponents = ({
	onLoad,
	onError,
}: {
	onLoad?: () => void;
	onError?: (error: string | Event) => void;
}): (() => void) => {
	// Check if we're in browser environment
	if (typeof window === 'undefined') {
		return () => {}; // Return empty cleanup function for SSR
	}

	// Check if script is already loaded
	if ((window as any).CheckoutWebComponents) {
		onLoad?.();
		return () => {}; // Return empty cleanup function
	}

	// Check if script is already being loaded by ID
	const existingScript = document.getElementById(
		CHECKOUT_WEB_COMPONENTS_SCRIPT_ID,
	);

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

	// Use EmbedScript to load the script
	const script = EmbedScript({
		id: CHECKOUT_WEB_COMPONENTS_SCRIPT_ID,
		scriptSrc: 'https://checkout-web-components.checkout.com/index.js',
		scriptAsync: true,
		isServer: false,
		callback: onLoad,
		onError: onError,
	});

	// Return cleanup function
	return () => {
		// EmbedScript returns HTMLScriptElement on client-side, string on server-side
		if (
			script &&
			typeof script !== 'string' &&
			document.body.contains(script)
		) {
			document.body.removeChild(script);
		}
	};
};
