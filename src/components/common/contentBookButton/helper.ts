import type { TCtaSupportedLocale } from 'Types/ctaCopyExperiment';

import {
	ANALYTICS_CONTAINER_NAMES,
	ANALYTICS_PROPERTIES,
} from 'Constants/analytics';
import { CHECK_AVAILABILITY_CTA } from 'Constants/ctaCopyExperiment';
import { EXPERIMENT_NAMES, type TCtaCopyVariant } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import type { TBuildExpClickTrackingParams, TCtaLabelParams } from './types';

export function getExperimentFlags(
	normalizedLang: string,
	isClientSideExperimentResolutionPending: boolean,
	ctaCopyBucket: TCtaCopyVariant | null | undefined,
	isBot: boolean,
) {
	const isLocaleInCtaExperiment =
		CHECK_AVAILABILITY_CTA.supportedLocales.includes(
			normalizedLang as TCtaSupportedLocale,
		);
	const isCtaExperimentPending =
		isLocaleInCtaExperiment &&
		isClientSideExperimentResolutionPending &&
		!isBot;
	const isExperimentBucketAssigned =
		isLocaleInCtaExperiment && ctaCopyBucket != null;

	return {
		isLocaleInCtaExperiment,
		isCtaExperimentPending,
		isExperimentBucketAssigned,
	};
}

export function isExperimentCopyVisible(
	params: Omit<TCtaLabelParams, 'resolvedCbbCheckAvail'>,
): boolean {
	const {
		isCtaExperimentPending,
		isOpenDated,
		hasComboVariants,
		isProductAvailable,
		isMultiVariantCombo,
		selectedVariantId,
	} = params;

	if (isCtaExperimentPending) return false;
	if (!isProductAvailable) return false;
	if (isOpenDated && !hasComboVariants) return false;
	if (isMultiVariantCombo && !selectedVariantId) return true;
	if (isMultiVariantCombo) return false;
	return true;
}

export function getPrimaryLabel(params: TCtaLabelParams): string {
	const {
		isCtaExperimentPending,
		isOpenDated,
		hasComboVariants,
		isProductAvailable,
		isMultiVariantCombo,
		selectedVariantId,
		resolvedCbbCheckAvail,
	} = params;

	switch (true) {
		case isCtaExperimentPending:
			return '';
		case !isProductAvailable:
			return strings.CMN_UNAVAILABLE;
		case isOpenDated && !hasComboVariants:
			return strings.CBB_BOOK_NOW;
		case isMultiVariantCombo && !selectedVariantId:
			return resolvedCbbCheckAvail;
		default:
			return isMultiVariantCombo ? strings.NEXT : resolvedCbbCheckAvail;
	}
}

export function buildExpClickTrackingProps(
	params: TBuildExpClickTrackingParams,
): Record<string, string> {
	const { normalizedLang, ctaCopyBucket, isExperimentCopy, primaryLabel } =
		params;

	if (!isExperimentCopy || !ctaCopyBucket) {
		return {};
	}

	const hasTreatmentB =
		CHECK_AVAILABILITY_CTA.hasTreatmentB[
			normalizedLang as TCtaSupportedLocale
		] ?? false;

	return {
		[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
			EXPERIMENT_NAMES.CTA_COPY_LOCALE_EXPERIMENT,
		[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: ctaCopyBucket,
		[ANALYTICS_PROPERTIES.CTA_TYPE]: CHECK_AVAILABILITY_CTA.ctaType,
		[ANALYTICS_PROPERTIES.CONTENT_COPY]: primaryLabel,
		[ANALYTICS_PROPERTIES.LANGUAGE]: normalizedLang,
		[ANALYTICS_PROPERTIES.CONTAINER]:
			ANALYTICS_CONTAINER_NAMES.CONTENT_BOOK_BUTTON,
		[ANALYTICS_PROPERTIES.HAS_TREATMENT_B_COPY]: String(hasTreatmentB),
	};
}
