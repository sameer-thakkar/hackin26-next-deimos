import { RnplBanner as RnplBannerCommon } from 'Components/common/reserveNowPayLater/rnplBanner';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

export const RnplBanner = ({
	openKnowMoreModal,
}: {
	openKnowMoreModal: () => void;
}) => {
	const { isReserveNowPayLaterFlowEnabled } = useRnpl();

	if (!isReserveNowPayLaterFlowEnabled()) {
		return null;
	}

	return <RnplBannerCommon openKnowMoreModal={openKnowMoreModal} isMobile />;
};
