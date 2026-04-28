import type { EXPERIMENT_VARIANTS } from 'Reducers/experiments';

import { ActionTypes } from './actions';

export const setExperimentsData = ({
	experiments,
}: {
	experiments: Record<string, EXPERIMENT_VARIANTS>;
}) => ({
	type: ActionTypes.SET_EXPERIMENTS_DATA,
	payload: { experiments },
});

export const setExperimentsLoading = (isLoading: boolean) => ({
	type: ActionTypes.SET_EXPERIMENTS_LOADING,
	payload: { isLoading },
});

export const setExperimentTracked = (experimentName: string) => ({
	type: ActionTypes.EXPERIMENT_TRACKED,
	payload: { experimentName },
});
