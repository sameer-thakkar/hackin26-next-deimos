import React from 'react';

import { Text } from '@headout/eevee';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { reviewSectionHeaderStyles } from './styles';

export const ReviewSectionHeader: React.FC = () => {
	const intl = useIntlAdapter();
	const styles = reviewSectionHeaderStyles();
	return (
		<div className={styles.container}>
			<Text as='h2' className={styles.text}>
				{intl.t('REVIEWS_SECTION.SECTION_HEADING')}
			</Text>
			<HeartBlimp className={styles.icon} aria-hidden />
		</div>
	);
};
