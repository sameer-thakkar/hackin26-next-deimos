import { useEffect, useState } from 'react';

import IconTextStrip from 'Components/common/iconTextStrip';

import { LivePriceIcon } from 'Assets/svg/desktop/checkoutPage';

import usePreviousProps from 'Hooks/usePreviousProps';
import { hasUnitPricePerPaxChanged } from 'Utils/breakupUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const LivePriceDisclaimer = ({
	breakup,
	onLivePricingChange,
}: {
	breakup: any;
	onLivePricingChange?: (arg: boolean) => void;
}) => {
	const intl = useIntlAdapter();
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
			description={intl.t('LIVE_PRICE.DISCLAIMER.DESCRIPTION')}
			icon={LivePriceIcon}
		/>
	);
};

export default LivePriceDisclaimer;
