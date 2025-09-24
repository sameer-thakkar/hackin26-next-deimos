import type { TCitySection } from 'Zustand/slices/citySections/types';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';

import { LOG_LEVELS } from 'Constants/constants';

/**
 * Processes a single city page section and creates a data loading promise.
 *
 * This function handles the complete lifecycle of loading data for a city page section:
 * 1. Retrieves existing data props from both Redux and Zustand stores
 * 2. Calls the component's data loader with the necessary parameters
 * 3. Stores the loaded data back into the appropriate store
 * 4. Updates section metadata and loading state
 * 5. Handles errors with logging for debugging
 *
 * @param {TCitySection} section - The section configuration object containing type, id, and other metadata
 * @param {any} component - The registered component from ComponentRegistry with dataLoader, selectors, etc.
 * @param {string} currentCityCode - The city code for which data is being loaded (e.g., 'NYC', 'LON')
 * @param {string} lang - The language code for localization (e.g., 'en', 'es', 'fr')
 * @param {string} currency - The currency code for pricing (e.g., 'USD', 'EUR', 'GBP')
 * @param {any} store - Redux store instance for accessing/updating Redux state
 * @param {any} zStore - Zustand store instance for accessing/updating Zustand state
 * @param {boolean} isBot - Whether the request is from a search engine bot (affects data loading strategy)
 *
 * @returns {Promise<any>} A promise that resolves when the section data is successfully loaded and stored,
 */
export const processSectionDataLoading = (
	section: TCitySection,
	component: any,
	currentCityCode: string,
	lang: string,
	currency: string,
	store: any,
	zStore: any,
	isBot: boolean,
) => {
	// Gather existing data props from both stores
	// These props are used when storing the loaded data in the store
	const rStoreLoadedDataProps =
		component.rStoreLoadedDataPropsSelector?.(store.getState()) ?? {};
	const zStoreLoadedDataProps =
		component.zStoreLoadedDataPropsSelector?.(zStore.getState()) ?? {};

	// Combine props from both stores for unified data handling
	// The component will use these props to decide how to store the newly loaded data
	const storeLoadedDataProps = {
		...rStoreLoadedDataProps,
		...zStoreLoadedDataProps,
	};

	// Get the current Zustand store state for later metadata updates
	const zStoreState = zStore.getState();

	// STEP 3: Execute the component's data loader and return the promise chain
	return component
		.dataLoader({
			section,
			cityCode: currentCityCode,
			lang,
			currencyParam: getApiCurrencyParameter(store.getState(), currency),
			storeLoadedData: (data: any) => {
				// Store the loaded data back into the appropriate store
				// The component decides how and where to store the data based on storeLoadedDataProps
				component.storeLoadedData?.(data, storeLoadedDataProps);
			},
			isBot,
		})
		.then((res: any) => {
			// Update section metadata and mark as loaded

			// Update section metadata if the component provides a metadata extractor
			if (component.getSectionMetaData) {
				const metaData = component.getSectionMetaData(res);
				zStoreState.updateSectionMetaData(
					currentCityCode,
					section.id,
					metaData,
				);
			}

			// Mark this section as successfully loaded in the Zustand store
			// This prevents unnecessary re-loading and enables proper loading states
			zStoreState.setSectionDataLoaded(currentCityCode, section.id, true);
		})
		.catch((e: any) => {
			// Log the error for monitoring and debugging
			// Errors are logged but don't break the overall page loading process
			sendCoralogixLog({
				title: '[City Page] Error loading section data on server',
				severity: LOG_LEVELS.ERROR as any,
				metaData: {
					section: section.type,
					error: e,
				},
			});
		});
};
