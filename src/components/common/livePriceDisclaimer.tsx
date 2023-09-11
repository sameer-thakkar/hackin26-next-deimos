import { useEffect, useState } from 'react';

import IconTextStrip from 'Components/common/iconTextStrip';

import { LivePriceIcon } from 'Assets/svg/desktop/checkoutPage';

import usePreviousProps from 'Hooks/usePreviousProps';
import { hasUnitPricePerPaxChanged } from 'Utils/breakupUtils';

import { strings } from 'Constants/strings';

const LivePriceDisclaimer = ({
	breakup,
	onLivePricingChange,
}: {
	breakup: any;
	onLivePricingChange?: (arg: boolean) => void;
}) => {
	const prevBreakup = usePreviousProps(breakup);
	const [showDisclaimer, setDisclaimer] = useState(false);

	useEffect(() => {
		if (breakup) {
			if (hasUnitPricePerPaxChanged(breakup, prevBreakup)) {
				setDisclaimer(true);
				onLivePricingChange?.(true);
			}
		}
	}, [prevBreakup, breakup]);

	if (!showDisclaimer) return null;

	return (
		<IconTextStrip
			description={strings.LIVE_PRICE.DISCLAIMER.DESCRIPTION}
			icon={LivePriceIcon}
		/>
	);
};

export default LivePriceDisclaimer;
