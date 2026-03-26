import React from 'react';

import { Text } from '@headout/eevee';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import { strings } from 'Constants/strings';

import { reviewSectionHeaderStyles } from './styles';

export const ReviewSectionHeader: React.FC = () => {
	const styles = reviewSectionHeaderStyles();
	return (
		<div className={styles.container}>
			<Text as='h2' className={styles.text}>
				{strings.REVIEWS_SECTION.SECTION_HEADING}
			</Text>
			<HeartBlimp className={styles.icon} aria-hidden />
		</div>
	);
};
