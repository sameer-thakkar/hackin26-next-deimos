import React from 'react';

import { CallUsOverlay } from '@headout/espeon/components/CallUsOverlay';

import PlatformUtils from 'Utils/platformUtils';

import { SUPPORT_PHONE_NUMBERS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import type { TCallUsProps } from './types';

function CallUs({ isOpen, onClose }: TCallUsProps) {
	const isDesktop = PlatformUtils.isDesktop();
	const handlePhoneNumberClick = (phoneNumber: {
		phoneNumber: string;
		countryName: string;
	}) => {
		window.open(
			`tel:${phoneNumber.phoneNumber}`,
			'_blank',
			'noopener,noreferrer',
		);
	};
	return (
		<CallUsOverlay
			title={strings.FT_CALL}
			subtitle={strings.FT_CALL_DISCLAIMER}
			isDesktop={isDesktop}
			phoneNumbers={SUPPORT_PHONE_NUMBERS}
			onPhoneNumberClick={handlePhoneNumberClick}
			isOpen={isOpen}
			onClose={onClose}
		/>
	);
}

export default CallUs;
