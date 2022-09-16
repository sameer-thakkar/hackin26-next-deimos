import {
	CASHBACK_EFFICACY_EXPERIMENT_DOMAINS,
	COOKIE,
} from 'Constants/constants';
import { error } from '../logUtils';
import UniqueId from '../uniqueId';
import { EXPERIMENTS, EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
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
	EXPERIMENT_TYPE,
	sandboxId,
	noTrack = false,
	additionalEventProps,
) => {
	const experiment = EXPERIMENTS[EXPERIMENT_TYPE];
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

export const checkIfNonExperimentGroup = hostUrl => {
	return CASHBACK_EFFICACY_EXPERIMENT_DOMAINS.includes(hostUrl);
};

export const shouldShowCashback = ({ hsid, domainConfig }) => {
	if (!hsid || !domainConfig.showCashbackInfo) return false;

	if (
		!checkIfNonExperimentGroup(domainConfig?.host) &&
		domainConfig.showCashbackInfo
	)
		return true;

	const variant = getABTestingVariantBySandboxId(
		EXPERIMENT_NAMES.CASHBACK_EFFICACY,
		hsid,
		true,
	);

	return variant === VARIANTS.SHOW_CASHBACK && domainConfig.showCashbackInfo;
};
