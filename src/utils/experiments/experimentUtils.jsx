import { COOKIE } from 'Constants/constants';
import LogUtils from '../logUtils';
import UniqueId from '../uniqueId';
import { EXPERIMENTS } from 'Constants/experiments';
import Analytics from 'Utils/analytics';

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
	const variant = resolveBucket(experiment, cookies);
	Analytics.trackEvent({
		eventName: 'Experiment Viewed',
		'Experiment Name': experiment.experimentName,
		'Experiment Variant': variant,
	});
	return variant;
};

export const getExperimentVariables = experimentName =>
	(window && window.experiments && window.experiments[experimentName]) || {};
