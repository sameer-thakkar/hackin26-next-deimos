import type { TCitySection } from 'Zustand/slices/citySections/types';

import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const sectionDataLoader = async (props: {
	section: TCitySection;
	storeLoadedData?: (data: any) => void;
}) => {
	const { section, storeLoadedData } = props;
	const { endpoint } = section;
	const url = `${getApiCDNBaseUrlV2({})}${endpoint}`;
	return fetch(url)
		.then(res => res.json())
		.then(json => {
			if (storeLoadedData) {
				storeLoadedData(json);
			}
			return json;
		});
};
