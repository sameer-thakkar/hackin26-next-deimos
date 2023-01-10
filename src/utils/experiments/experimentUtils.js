import { COOKIE } from 'Constants/constants';
import { error } from '../logUtils';
import UniqueId from '../uniqueId';
import { EXPERIMENTS } from 'Constants/experiments';
import { trackEvent } from '../analytics';

import {
	COLLECTIONS_EXCLUDED_FROM_SHOWING_HOLIDAY_PROMO_BANNER,
	PAGE_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import cookies from 'nookies';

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

export const shouldShowHolidayBanner = ({ query, currentPage, couponCode }) => {
	if (!couponCode) return false;

	const { bi, id } = query;

	if (bi) return false;

	const correctPage =
		currentPage === PAGE_TYPE.HOME ||
		currentPage === PAGE_TYPE.CITY ||
		(currentPage === PAGE_TYPE.COLLECTION &&
			!COLLECTIONS_EXCLUDED_FROM_SHOWING_HOLIDAY_PROMO_BANNER.includes(
				Number(id),
			));

	if (!correctPage) return false;

	const cookie = cookies.get();

	if (!cookie['h-sid']) return false;

	const isTreatment =
		getABTestingVariant(
			EXPERIMENT_NAMES.HOLIDAY_BANNER_VISIBILITY,
			cookie,
		) === VARIANTS.SHOW_HOLIDAY_BANNER;

	return isTreatment;
};
