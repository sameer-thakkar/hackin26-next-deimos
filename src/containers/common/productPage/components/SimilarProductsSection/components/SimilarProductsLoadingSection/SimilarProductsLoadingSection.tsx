import { memo } from 'react';

import { Box } from '@headout/eevee';

import RenderOneOf from 'Components/common/renderOneOf';

import {
	desktopPlaceholderStyles,
	desktopSectionContainerStyles,
	mobilePlaceholderStyles,
	mobileSectionContainerHiddenStyles,
	mobileSectionContainerStyles,
} from './styles';
import type { TSimilarProductsLoadingSectionProps } from './types';

export const SimilarProductsLoadingSection = memo(
	({ isInWebviewMode, isMobile }: TSimilarProductsLoadingSectionProps) => {
		const mobileSectionContainerClass = isInWebviewMode
			? mobileSectionContainerHiddenStyles
			: mobileSectionContainerStyles;

		return (
			<RenderOneOf positionalConditions={[isMobile]}>
				<div className={mobileSectionContainerClass}>
					<div className={mobilePlaceholderStyles} />
				</div>
				<Box as='div' className={desktopSectionContainerStyles}>
					<div className={desktopPlaceholderStyles} />
				</Box>
			</RenderOneOf>
		);
	},
);

SimilarProductsLoadingSection.displayName = 'SimilarProductsLoadingSection';
