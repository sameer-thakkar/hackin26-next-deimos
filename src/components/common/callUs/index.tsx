import React from 'react';

import { Box, Text } from '@headout/eevee';
import { CallUsOverlay } from '@headout/espeon/components/CallUsOverlay';

import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SUPPORT_PHONE_NUMBERS } from 'Constants/constants';

import { callUsStylesRecipe } from './style';
import type { TCallUsProps } from './types';

function CallUs({ isOpen, onClose }: TCallUsProps) {
	const intl = useIntlAdapter();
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
		<Box className={styles.container}>
			<Text className={styles.heading}>
				{intl.t('FT_CALL_US_DISCLAIMER.HEADING')}
			</Text>
			<Box as='ul' className={styles.subtitleContainer}>
				<Box as='li'>
					<Text as='span' className={styles.subtext}>
						{intl.t('FT_CALL_US_DISCLAIMER.SUBTEXT1')}
					</Text>
				</Box>
				<Box as='li'>
					<Text as='span' className={styles.subtext}>
						{intl.t('FT_CALL_US_DISCLAIMER.SUBTEXT2')}
					</Text>
				</Box>
			</Box>
		</Box>
	);

	return (
		<CallUsOverlay
			title={intl.t('FT_CALL')}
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
