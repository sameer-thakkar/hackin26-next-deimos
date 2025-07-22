import React from 'react';

import { Link, Text } from '@headout/eevee';
import { CallUsOverlay } from '@headout/espeon/components/CallUsOverlay';

import PlatformUtils from 'Utils/platformUtils';

import { SUPPORT_PHONE_NUMBERS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { callUsStylesRecipe } from './style';
import type { TCallUsProps } from './types';

function CallUs({ isOpen, onClose, handleChatClick }: TCallUsProps) {
	const isDesktop = PlatformUtils.isDesktop();
	const styles = callUsStylesRecipe();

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

	const subtitle: React.ReactNode = (
		<Text as='span' className={styles.subtitleContainer}>
			{strings.FT_CALL_DISCLAIMER}{' '}
			<Link
				className={styles.subtitleLink}
				as='button'
				onClick={handleChatClick}
				size='medium'
				linkType='candy'
				text={`${strings.HERE.toLowerCase()}.`}
			/>
		</Text>
	);
	return (
		<CallUsOverlay
			title={strings.FT_CALL}
			subtitle={subtitle}
			isDesktop={isDesktop}
			phoneNumbers={SUPPORT_PHONE_NUMBERS}
			onPhoneNumberClick={handlePhoneNumberClick}
			isOpen={isOpen}
			onClose={onClose}
		/>
	);
}

export default CallUs;
