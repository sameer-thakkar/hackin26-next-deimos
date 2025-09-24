import type { TStateCreator } from 'Zustand/type';

import type { TCitySection, TCitySectionActions } from './types';

export const citySectionsStoreActions: TStateCreator<
	TCitySectionActions
> = set => ({
	setCitySection: (cityCode: string, sections: TCitySection[]) =>
		set(state => {
			state.citySections[cityCode] = sections;
			return state;
		}),
	updateSectionMetaData: (
		cityCode: string,
		id: string,
		metaData: Record<string, any>,
	) =>
		set(state => {
			const section = state.citySections[cityCode]?.find(
				s => s.id === id,
			);
			if (section) {
				section.metaData = metaData;
			}
			return state;
		}),
	setSectionDataLoaded: (cityCode: string, id: string, dataLoaded: boolean) =>
		set(state => {
			const section = state.citySections[cityCode]?.find(
				s => s.id === id,
			);
			if (section) {
				section.dataLoaded = dataLoaded;
			}
			return state;
		}),
});
