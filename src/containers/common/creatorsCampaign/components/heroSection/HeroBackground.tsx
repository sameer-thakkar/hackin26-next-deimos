import { NoSlotsAvailableMobileBackground } from 'Assets/svg/creatorsCampaign/mobile/NoSlotsAvailableBackground';
import { SlotsAvailableMobileBackground } from 'Assets/svg/creatorsCampaign/mobile/SlotsAvailableBackground';

import type { THeroBackgroundProps } from './types';

export const HeroBackground = ({ isSlotAvailable }: THeroBackgroundProps) => {
	if (!isSlotAvailable) {
		return <NoSlotsAvailableMobileBackground />;
	}

	return <SlotsAvailableMobileBackground />;
};
