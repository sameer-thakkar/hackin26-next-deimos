import { useEffect } from 'react';

import { RnplBanner as RnplBannerCommon } from 'Components/common/reserveNowPayLater/rnplBanner';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';

import { EXPERIMENT_NAMES } from 'Constants/experiments';

export const RnplBanner = ({
	openKnowMoreModal,
}: {
	openKnowMoreModal: () => void;
}) => {
	const {
		isReserveNowPayLaterFlowEnabled,
		shouldTrackReserveNowPayLater,
		hsid,
	} = useRnpl();

	useEffect(() => {
		if (shouldTrackReserveNowPayLater) {
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.RESERVE_NOW_PAY_LATER_MWEB,
				hsid,
			);
		}
	}, [shouldTrackReserveNowPayLater]);

	if (!isReserveNowPayLaterFlowEnabled) {
		return null;
	}

	return <RnplBannerCommon openKnowMoreModal={openKnowMoreModal} isMobile />;
};
