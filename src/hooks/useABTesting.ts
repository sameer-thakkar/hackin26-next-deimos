import React, { useEffect } from 'react';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';

/**
 * Hook to get A/B Testing variant for `EXPERIMENT_TYPE` _(see - src/constants/experiments.js)_
 */

const useABTesting = (
	shouldResolveVariant = false,
	EXPERIMENT_TYPE: string,
	sandboxId,
	noTrack = false,
) => {
	const [variant, setVariant] = React.useState<boolean>(null);

	useEffect(() => {
		if (!shouldResolveVariant || !sandboxId) return;

		const abTestingVariant = getABTestingVariantBySandboxId(
			EXPERIMENT_TYPE,
			sandboxId,
			noTrack,
		);

		setVariant(abTestingVariant);
	}, [EXPERIMENT_TYPE, noTrack, sandboxId, shouldResolveVariant]);

	return variant;
};

export default useABTesting;
