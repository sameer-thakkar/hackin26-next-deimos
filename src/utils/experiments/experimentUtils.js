import { COOKIE, HSID_DEFAULT_VALUE } from 'Constants/constants';
import { error } from '../logUtils';
import UniqueId from '../uniqueId';
import { EXPERIMENT_NAMES, EXPERIMENTS } from 'Constants/experiments';
import { trackEvent } from '../analytics';

export const resolveBucket = (experiment, cookies) => {
	const sandboxId = cookies?.[COOKIE.SANDBOX_ID];
	if (!sandboxId) {
		error('null sandbox id', cookies, experiment.experimentName);
	}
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
	EXPERIMENT_NAME,
	sandboxId,
	noTrack = false,
	additionalEventProps,
) => {
	const experiment = EXPERIMENTS[EXPERIMENT_NAME];
	const variant = experiment.getBucket(new UniqueId(sandboxId));
	if (!noTrack)
		trackEvent({
			eventName: 'Experiment Viewed',
			'Experiment Name': experiment.experimentName,
			'Experiment Variant': variant,
			...additionalEventProps,
		});
	return variant;
};

export const getExperimentVariables = experimentName =>
	(window && window.experiments && window.experiments[experimentName]) || {};

export const getSearchAdoptionExperimentVariant = ({
	hsid,
	noTrack = false,
}) => {
	if (hsid !== HSID_DEFAULT_VALUE) {
		return getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SEARCH_ADOPTION,
			hsid,
			noTrack,
		);
	}
};
