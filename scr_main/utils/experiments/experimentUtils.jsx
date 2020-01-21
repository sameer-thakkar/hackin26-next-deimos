import { COOKIE } from 'Constants/constants';
import LogUtils from '../logUtils';
import UniqueId from '../uniqueId';
import { EXPERIMENTS } from 'Constants/experiments';

export const resolveBucket = (experiment, cookies) => {
	const sandboxId = cookies.get(COOKIE.SANDBOX_ID);
	if (!sandboxId) {
		LogUtils.error('null sandbox id', cookies.getAll());
	}
	const uniqueId = sandboxId ? new UniqueId(sandboxId) : null;
	return experiment.getBucket(uniqueId);
};

export const getABTestingVariant = (EXPERIMENT_TYPE, cookies) => {
	const experiment = EXPERIMENTS[EXPERIMENT_TYPE];
	return resolveBucket(experiment, cookies);
};

export const getExperimentVariables = experimentName =>
	(window && window.experiments && window.experiments[experimentName]) || {};
