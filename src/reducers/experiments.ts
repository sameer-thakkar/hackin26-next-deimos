import { ActionTypes } from 'Actions/actions';

export enum EXPERIMENT_VARIANTS {
	CONTROL = 'Control',
	TREATMENT = 'Treatment',
}

type ExperimentsState = {
	experiments: Record<string, EXPERIMENT_VARIANTS>;
	isLoading: boolean;
};

const initialState: ExperimentsState = {
	experiments: {},
	isLoading: true,
};

export const experimentsReducer = (
	state = initialState,
	action: any,
): ExperimentsState => {
	switch (action.type) {
		case ActionTypes.SET_EXPERIMENTS_DATA: {
			const { experiments } = action.payload;
			return { ...state, experiments, isLoading: false };
		}
		case ActionTypes.SET_EXPERIMENTS_LOADING: {
			const { isLoading } = action.payload;
			return { ...state, isLoading };
		}
		default:
			return state;
	}
};

export const getExperiment = (state: any, experimentName: string) => {
	return state?.experiments?.experiments?.[experimentName];
};

export const getExperiments = (state: any) => {
	return state?.experiments;
};
