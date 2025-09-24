import React from 'react';

import {
	EOrientation,
	ProductCardLoader,
} from '@headout/espeon/components/ProductCard';

import { experiencesSectionLoaderStyles } from '../styles';

export const ExperiencesSectionLoader = () => {
	return (
		<div className={experiencesSectionLoaderStyles}>
			{[0, 1].map(index => (
				<ProductCardLoader
					key={index}
					orientation={EOrientation.Vertical}
				/>
			))}
		</div>
	);
};
