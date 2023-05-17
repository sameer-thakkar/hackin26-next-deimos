import React, { useEffect } from 'react';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';

/**
 * Hook to get A/B Testing variant for `EXPERIMENT_TYPE` _(see - src/constants/experiments.js)_
 */
type Props = {
	shouldResolveVariant?: boolean;
	EXPERIMENT_TYPE: string;
	sandboxId: string | null;
	noTrack?: boolean;
	additionalEventProps?: any;
};
const useABTesting = ({
	shouldResolveVariant = true,
	EXPERIMENT_TYPE,
	sandboxId,
	noTrack = false,
	additionalEventProps,
}: Props) => {
	const [variant, setVariant] = React.useState<string | null>(null);

	useEffect(() => {
		if (
			!shouldResolveVariant ||
			sandboxId === HSID_DEFAULT_VALUE ||
			variant !== null
		)
			return;

		const abTestingVariant = getABTestingVariantBySandboxId(
			EXPERIMENT_TYPE,
			sandboxId,
			noTrack,
			additionalEventProps,
		);

		setVariant(abTestingVariant);
	}, [
		EXPERIMENT_TYPE,
		noTrack,
		sandboxId,
		additionalEventProps,
		shouldResolveVariant,
		variant,
	]);

	return variant;
};

export default useABTesting;
