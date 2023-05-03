import { trackEvent } from 'Utils/analytics';
import { error } from 'Utils/logUtils';
import UniqueId from 'Utils/uniqueId';

import {
	CASHBACK_EXPERIMENT_TGIDS,
	COOKIE,
	HEADOUT_DOMAIN,
} from 'Constants/constants';
import { EXPERIMENTS } from 'Constants/experiments';

export const resolveBucket = (experiment: any, cookies: any) => {
	const sandboxId = cookies?.[COOKIE.SANDBOX_ID];
	if (!sandboxId) {
		error('null sandbox id', cookies, experiment.experimentName);
	}
	const uniqueId = sandboxId ? new UniqueId(sandboxId) : null;
	return experiment.getBucket(uniqueId);
};

export const getABTestingVariant = (
	EXPERIMENT_TYPE: any,
	cookies: any,
	noTrack = false,
) => {
	const experiment = (EXPERIMENTS as any)[EXPERIMENT_TYPE];
	const variant = resolveBucket(experiment, cookies);
	if (!noTrack)
		trackEvent({
			eventName: 'Experiment Viewed',
			'Experiment Name': (experiment as any).experimentName,
			'Experiment Variant': variant,
		});
	return variant;
};

export const getABTestingVariantBySandboxId = (
	EXPERIMENT_NAME: any,
	sandboxId: any,
	noTrack = false,
	additionalEventProps: any = {},
) => {
	const experiment = EXPERIMENTS[EXPERIMENT_NAME];
	const variant = experiment.getBucket(new UniqueId(sandboxId));
	if (!noTrack)
		trackEvent({
			eventName: 'Experiment Viewed',
			'Experiment Name': (experiment as any).experimentName,
			'Experiment Variant': variant,
			...additionalEventProps,
		});
	return variant;
};

export const getExperimentVariables = (experimentName: any) =>
	(window &&
		(window as any).experiments &&
		(window as any).experiments[experimentName]) ||
	{};

export const isCashbackExperimentValid = ({
	host,
	tgid,
}: {
	host?: string;
	tgid?: string;
}) => {
	if (
		host !== HEADOUT_DOMAIN &&
		tgid &&
		CASHBACK_EXPERIMENT_TGIDS.includes(parseInt(tgid))
	)
		return true;
	return false;
};
