import React, { useEffect } from 'react';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';

/**
 * Hook to get A/B Testing variant for `EXPERIMENT_TYPE` _(see - src/constants/experiments.js)_
 */

const useABTesting = ({
	shouldResolveVariant = false,
	// @ts-expect-error TS(7031): Binding element 'EXPERIMENT_TYPE' implicitly has a... Remove this comment to see the full error message
	EXPERIMENT_TYPE,
	// @ts-expect-error TS(7031): Binding element 'sandboxId' implicitly has an 'any... Remove this comment to see the full error message
	sandboxId,
	noTrack = false,
}) => {
	// @ts-expect-error TS(2345): Argument of type 'null' is not assignable to param... Remove this comment to see the full error message
	const [variant, setVariant] = React.useState<string>(null);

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
