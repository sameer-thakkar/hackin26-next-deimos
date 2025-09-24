import type { TPersona } from 'Zustand/entityTypes/persona';
import type { TStateCreator } from 'Zustand/type';

import type { TPersonasActions } from './types';

export const personasStoreActions: TStateCreator<TPersonasActions> = set => ({
	addPersonas: (cityCode: string, personas: TPersona[]) => {
		set(state => ({
			personas: { ...state.personas, [cityCode]: personas },
		}));
	},
});
