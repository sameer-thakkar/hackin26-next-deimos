import React from 'react';

import {
	EOrientation,
	MiniProductCardLoader,
} from '@headout/espeon/components/MiniProductCard';

import { sectionStyles } from '../styles';

export const TopOffersSectionLoader = () => {
	const styles = sectionStyles();
	return (
		<div className={styles.productCardsContainer}>
			{Array.from({ length: 4 }).map((_, index) => (
				<MiniProductCardLoader
					key={index}
					orientation={EOrientation.Vertical}
				/>
			))}
		</div>
	);
};
