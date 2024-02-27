import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';

/**
 * Hook to get A/B Testing variant for `EXPERIMENT_TYPE` _(see - src/constants/experiments.js)_
 */
type Props = {
	shouldResolveVariant?: boolean;
	EXPERIMENT_TYPE: string;
	noTrack?: boolean;
	additionalEventProps?: any;
};
const useABTesting = ({
	shouldResolveVariant = true,
	EXPERIMENT_TYPE,
	noTrack = false,
	additionalEventProps,
}: Props) => {
	const [variant, setVariant] = React.useState<string | null>(null);
	const { sandboxId } = useSelector(state => {
		return {
			sandboxId: getSandboxID(state),
		};
	});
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
