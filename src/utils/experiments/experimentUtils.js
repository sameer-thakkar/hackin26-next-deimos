import { COOKIE } from 'Constants/constants';
import { error } from '../logUtils';
import UniqueId from '../uniqueId';
import { EXPERIMENTS } from 'Constants/experiments';
import { trackEvent } from '../analytics';

export const resolveBucket = (experiment, cookies) => {
	const sandboxId = cookies.get(COOKIE.SANDBOX_ID);
	if (!sandboxId) {
		error('null sandbox id', cookies, experiment.experimentName);
	}
	// eslint-disable-next-line no-console
	console.log('HSID', sandboxId, experiment.experimentName);
	const uniqueId = sandboxId ? new UniqueId(sandboxId) : null;
	return experiment.getBucket(uniqueId);
};

export const getABTestingVariant = (
	EXPERIMENT_TYPE,
	cookies,
	noTrack = false,
) => {
	const experiment = EXPERIMENTS[EXPERIMENT_TYPE];
	const variant = resolveBucket(experiment, cookies);
	if (!noTrack)
		trackEvent({
			eventName: 'Experiment Viewed',
			'Experiment Name': experiment.experimentName,
			'Experiment Variant': variant,
		});
	return variant;
};

export const getABTestingVariantBySandboxId = (
	EXPERIMENT_TYPE,
	sandboxId,
	noTrack = false,
) => {
	const experiment = EXPERIMENTS[EXPERIMENT_TYPE];
	const variant = experiment.getBucket(new UniqueId(sandboxId));
	if (!noTrack)
		trackEvent({
			eventName: 'Experiment Viewed',
			'Experiment Name': experiment.experimentName,
			'Experiment Variant': variant,
		});
	return variant;
};

export const getExperimentVariables = experimentName =>
	(window && window.experiments && window.experiments[experimentName]) || {};
