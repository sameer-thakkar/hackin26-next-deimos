import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import ExitIntentDialogContent from 'Components/common/AppDrops/components/ExitIntentDialogContent';
import ExitIntentBottomSheetContent from 'Components/common/AppDrops/components/ExitIntentSheetContent';
import type { TDropExitIntentProps } from 'Components/common/AppDrops/types';
import { checkIsEligibleForExitIntent } from 'Components/common/AppDrops/utils';
import { ExitIntentContentWrapper } from 'Components/common/ExitIntentPopup/ExitIntentContentWrapper';

import useExitIntent from 'Hooks/useExitIntent';
import { getCloudFrontCountryCode } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const DropsExitIntent = ({
	cityCode,
	paramLang,
}: TDropExitIntentProps) => {
	const [showExitIntentPopup, setShowExitIntentPopup] = useState(false);

	const { countryCode } = useSelector((state: any) => ({
		countryCode: getCloudFrontCountryCode(state),
	}));

	const isEnabled = checkIsEligibleForExitIntent(
		cityCode,
		countryCode,
		paramLang,
	);

	const handleExitIntent = () => {
		setShowExitIntentPopup(true);
	};

	const handleClose = () => {
		setShowExitIntentPopup(false);
	};

	useExitIntent({
		enabled: isEnabled,
		onExitIntent: handleExitIntent,
		minScrollDepthRatioForExitIntent: 0.9,
		maxErraticScrollsBeforeExitIntent: 15,
		inactivityTimeout: 30000,
		disableSwipeUpTrigger: true,
	});

	if (!isEnabled) {
		return null;
	}

	return (
		<ExitIntentContentWrapper
			isOpen={showExitIntentPopup}
			onClose={handleClose}
			contentComponent={<ExitIntentDialogContent />}
			mobileComponent={
				<ExitIntentBottomSheetContent onClose={handleClose} />
			}
			bottomSheetProps={{
				enableDrag: true,
				sheetHeight: 'auto',
			}}
			trackingEventName={ANALYTICS_EVENTS.DROPS_BANNER_SHOWN}
			trackingProperties={{
				[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Exit Modal',
			}}
		/>
	);
};
