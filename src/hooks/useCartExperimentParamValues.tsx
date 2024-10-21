import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import {
	getCartExperimentName,
	getCartExperimentVariant,
} from 'Utils/crossSell/baseUtils';
import { getProductFeatureFlags, getSandboxID } from 'Utils/stateUtils';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';

export const useCartExperimentParamValues = ({ id }: { id: string }) => {
	const { hsid, productFeatureFlags } = useSelector(state => ({
		hsid: getSandboxID(state),
		productFeatureFlags: getProductFeatureFlags(state, id),
	}));

	const cartExperimentParamValues = useMemo(() => {
		const isValidHsid = hsid && hsid !== HSID_DEFAULT_VALUE;
		if (!isValidHsid || !productFeatureFlags) return undefined;

		const { crossSellEnabled, addOnEnabled } = productFeatureFlags;

		const experimentName = getCartExperimentName(
			crossSellEnabled,
			addOnEnabled,
		);
		const experimentVariant = getCartExperimentVariant(
			hsid,
			crossSellEnabled,
			addOnEnabled,
		) as 'Control' | 'Treatment';

		if (
			(experimentVariant === 'Control' ||
				experimentVariant === 'Treatment') &&
			experimentName
		) {
			return {
				experimentName,
				experimentVariant,
			};
		}

		return undefined;
	}, [hsid, productFeatureFlags]);

	return cartExperimentParamValues;
};
