import { fetchCityPageSections } from 'Services/sections/fetchCityPageSections';
import type { TStateCreator } from 'Zustand/type';

import type { TCitySection, TCitySectionLoaders } from './types';

export const citySectionsStoreLoaders: TStateCreator<TCitySectionLoaders> = (
	_,
	get,
) => ({
	loadCitySections: async (
		cityCode: string,
		lang: string,
		platform: 'MOBILE_WEB' | 'DESKTOP_WEB',
		currencyParam?: string,
	) => {
		const { result } = await fetchCityPageSections(
			cityCode,
			lang,
			platform,
			currencyParam,
		);
		if (!result) {
			return;
		}
		const { sections } = result;
		const updatedSections = sections.map(
			(section: Omit<TCitySection, 'id'>, index: number) => ({
				...section,
				id: index,
			}),
		);
		const { setCitySection } = get();
		return setCitySection(cityCode, updatedSections);
	},
});
