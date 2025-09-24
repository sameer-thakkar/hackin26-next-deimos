import type { TPersona } from 'Zustand/entityTypes/persona';

export type TPersonasState = {
	personas: {
		[cityCode: string]: TPersona[];
	};
};

export type TPersonasActions = {
	addPersonas: (cityCode: string, personas: TPersona[]) => void;
};

export type TPersonasSlice = TPersonasState & TPersonasActions;
