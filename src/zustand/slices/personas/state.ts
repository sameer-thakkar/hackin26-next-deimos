import type { TStateCreator } from 'Zustand/type';

import type { TPersonasState } from './types';

export const personasStoreState: TStateCreator<TPersonasState> = () => ({
	personas: {},
});
