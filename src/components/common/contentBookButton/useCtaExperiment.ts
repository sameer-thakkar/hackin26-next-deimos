import { useMemo } from 'react';

import { useABTesting } from 'Hooks/useABTesting';
import { useAppSelector } from 'Hooks/useAppSelector';
import { resolveCtaCopy } from 'Utils/ctaCopyExperimentUtils';
import { resolveLang } from 'Utils/localizationUtils';
import { getIsClientSideExperimentResolutionPending } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getExperiment } from 'Reducers/experiments';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { CHECK_AVAILABILITY_CTA } from 'Constants/ctaCopyExperiment';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

import {
	getExperimentFlags,
	getPrimaryLabel,
	isExperimentCopyVisible,
} from './helper';
import type { TUseCtaExperimentParams, TUseCtaExperimentResult } from './types';

export function useCtaExperiment({
	lang,
	isBot = false,
	isOpenDated,
	hasComboVariants,
	isProductAvailable,
	isMultiVariantCombo,
	selectedVariantId,
}: TUseCtaExperimentParams): TUseCtaExperimentResult {
	const intl = useIntlAdapter();

	const ctaCopyBucket = useAppSelector(state =>
		getExperiment(state, EXPERIMENT_NAMES.CTA_COPY_LOCALE_EXPERIMENT),
	);
	const isClientSideExperimentResolutionPending = useAppSelector(
		getIsClientSideExperimentResolutionPending,
	);

	const normalizedLang = resolveLang(lang);

	const resolvedCbbCheckAvail = useMemo(
		() =>
			resolveCtaCopy({
				locale: normalizedLang,
				bucket: isBot ? null : ctaCopyBucket ?? null,
				ctaConfig: CHECK_AVAILABILITY_CTA,
				intl,
			}),
		[normalizedLang, ctaCopyBucket, isBot],
	);

	const { isCtaExperimentPending, isExperimentBucketAssigned } =
		getExperimentFlags(
			normalizedLang,
			isClientSideExperimentResolutionPending,
			ctaCopyBucket,
			isBot,
		);

	const isExperimentCopyInView = isExperimentCopyVisible({
		isCtaExperimentPending,
		isOpenDated,
		hasComboVariants,
		isProductAvailable,
		isMultiVariantCombo,
		selectedVariantId,
	});

	const isExperimentCopy =
		!isBot && isExperimentBucketAssigned && isExperimentCopyInView;

	const primaryLabel = getPrimaryLabel({
		intl,
		isCtaExperimentPending,
		isOpenDated,
		hasComboVariants,
		isProductAvailable,
		isMultiVariantCombo,
		selectedVariantId,
		resolvedCbbCheckAvail,
	});

	const experimentViewedEventProps = useMemo(
		() => ({
			[ANALYTICS_PROPERTIES.LANGUAGE]: normalizedLang,
		}),
		[normalizedLang],
	);

	useABTesting({
		experimentName: EXPERIMENT_NAMES.CTA_COPY_LOCALE_EXPERIMENT,
		noTrack: isBot,
		customEligibilityCheckFn: () => isExperimentCopy,
		additionalEventProps: experimentViewedEventProps,
	});

	return {
		normalizedLang,
		resolvedCbbCheckAvail,
		isCtaExperimentPending,
		isExperimentCopy,
		primaryLabel,
		ctaCopyBucket,
	};
}
