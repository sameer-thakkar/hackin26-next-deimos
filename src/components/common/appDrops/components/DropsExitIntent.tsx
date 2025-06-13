import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import { ExitIntentContentWrapper } from 'Components/common/ExitIntentPopup/ExitIntentContentWrapper';

import useExitIntent from 'Hooks/useExitIntent';
import { getCloudFrontCountryCode } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { type TDropsComponentProps } from '../types';
import { checkIsEligibleForExitIntent } from '../utils';

import ExitIntentDialogContent from './ExitIntentDialogContent';
import ExitIntentBottomSheetContent from './ExitIntentSheetContent';

export const DropsExitIntent = ({ cityCode }: TDropsComponentProps) => {
	const [showExitIntentPopup, setShowExitIntentPopup] = useState(false);

	const { countryCode } = useSelector((state: any) => ({
		countryCode: getCloudFrontCountryCode(state),
	}));

	const isEnabled = useMemo(
		() => checkIsEligibleForExitIntent(cityCode ?? '', countryCode),
		[cityCode, countryCode],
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
		minScrollDepthRatioForExitIntent: 0.7,
		maxErraticScrollsBeforeExitIntent: 10,
		inactivityTimeout: 30000,
	});

	if (!isEnabled) {
		return null;
	}

	return (
		<ExitIntentContentWrapper
			isOpen={showExitIntentPopup}
			onClose={handleClose}
			contentComponent={<ExitIntentDialogContent cityCode={cityCode} />}
			mobileComponent={
				<ExitIntentBottomSheetContent
					onClose={handleClose}
					cityCode={cityCode}
				/>
			}
			trackingEventName={ANALYTICS_EVENTS.DROPS_BANNER_SHOWN}
			trackingProperties={{
				[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Exit Modal',
			}}
		/>
	);
};
