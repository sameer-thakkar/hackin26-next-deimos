import type { TStateCreator } from 'Zustand/type';

import type { TCitySections, TCitySectionState } from './types';

export const citySectionsStoreState: TStateCreator<TCitySectionState> = () => ({
	citySections: {} as TCitySections,
});
