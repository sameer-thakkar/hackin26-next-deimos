import dynamic from 'next/dynamic';

import type { THeroBackgroundProps } from './types';

const SlotsAvailableMobileBackground = dynamic(() =>
	import(
		/* webpackChunkName: "SlotsAvailableMobileBackground" */ 'Assets/svg/creatorsCampaign/mobile/SlotsAvailableBackground'
	).then(mod => mod.SlotsAvailableMobileBackground),
);

const NoSlotsAvailableMobileBackground = dynamic(() =>
	import(
		/* webpackChunkName: "NoSlotsAvailableMobileBackground" */ 'Assets/svg/creatorsCampaign/mobile/NoSlotsAvailableBackground'
	).then(mod => mod.NoSlotsAvailableMobileBackground),
);

export const HeroBackground = ({ isSlotAvailable }: THeroBackgroundProps) => {
	if (!isSlotAvailable) {
		return <NoSlotsAvailableMobileBackground />;
	}

	return <SlotsAvailableMobileBackground />;
};
