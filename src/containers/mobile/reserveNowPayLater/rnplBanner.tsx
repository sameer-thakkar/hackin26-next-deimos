import Conditional from 'Components/common/conditional';
import { RnplBanner as RnplBannerCommon } from 'Components/common/reserveNowPayLater/rnplBanner';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

export const RnplBanner = ({
	openKnowMoreModal,
}: {
	openKnowMoreModal: () => void;
}) => {
	const { isReserveNowPayLaterFlowEnabled, hasSingleVariant } = useRnpl(true);

	if (!isReserveNowPayLaterFlowEnabled()) {
		return null;
	}

	return (
		<Conditional if={hasSingleVariant}>
			<RnplBannerCommon openKnowMoreModal={openKnowMoreModal} isMobile />
		</Conditional>
	);
};
