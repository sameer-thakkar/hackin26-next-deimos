import { Box } from '@headout/eevee';
import { applyStylesOverride } from '@headout/espeon/utils/css';

import SkeletonLoader from 'Components/common/skeletonLoader';

import {
	contentSkeletonStyles,
	headingSkeletonStyles,
	sectionSkeletonStyles,
} from './styles';
import type { TProductPageSectionSkeletonProps } from './types';

const getResponsiveValue = (
	value: TProductPageSectionSkeletonProps['headingWidth'],
	isMobile: boolean,
) => {
	if (!value) {
		return '';
	}

	if (typeof value === 'string') {
		return value;
	}

	return isMobile ? value.mobile : value.desktop;
};

export const ProductPageSectionSkeleton = ({
	children,
	headingHeight = {
		desktop: '2rem',
		mobile: '1.5rem',
	},
	headingWidth = {
		desktop: '14rem',
		mobile: '10.5rem',
	},
	isMobile = false,
	overrideStyles,
}: TProductPageSectionSkeletonProps) => {
	const resolvedHeadingWidth = getResponsiveValue(headingWidth, isMobile);
	const resolvedHeadingHeight = getResponsiveValue(headingHeight, isMobile);

	return (
		<Box
			className={applyStylesOverride(
				sectionSkeletonStyles,
				overrideStyles?.root,
			)}
		>
			<Box
				className={applyStylesOverride(
					headingSkeletonStyles,
					overrideStyles?.heading,
				)}
			>
				<SkeletonLoader
					width={resolvedHeadingWidth}
					height={resolvedHeadingHeight}
				/>
			</Box>
			<Box
				className={applyStylesOverride(
					contentSkeletonStyles,
					overrideStyles?.content,
				)}
			>
				{children}
			</Box>
		</Box>
	);
};
