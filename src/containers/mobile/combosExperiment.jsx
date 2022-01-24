import React from 'react';
import dynamic from 'next/dynamic';
import withCookies from 'HOC/withCookies';
import PageLoader from 'Components/common/pageLoader';
import { VARIANTS } from 'Constants/experiments';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

const OldComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/oldComboSelectScreen'),
	{
		loading: PageLoader,
	},
);
const ComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/comboSelectScreen'),
	{
		loading: PageLoader,
	},
);

const CombosExperiment = ({ comboStep, comboSubstep, cookies }) => {
	const experimentName = 'COMBOS_MWEB_UI_OVERHAUL';
	const combosMwebUI = React.useMemo(
		() => getABTestingVariant(experimentName, cookies),
		[cookies],
	);

	return combosMwebUI === VARIANTS.OLD_COMBOS_MWEB_UI ? (
		<OldComboSelectScreenMobile
			startingStep={comboStep}
			startingSubstep={comboSubstep}
		/>
	) : (
		<ComboSelectScreenMobile
			startingStep={comboStep}
			startingSubstep={comboSubstep}
		/>
	);
};

export default withCookies(CombosExperiment);
