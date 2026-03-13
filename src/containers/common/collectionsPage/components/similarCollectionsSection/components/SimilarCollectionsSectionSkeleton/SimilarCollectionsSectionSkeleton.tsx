import React from 'react';

import { Box } from '@headout/eevee';
import { CollectionBasicInfoCardSkeleton } from '@headout/espeon/components/CollectionBasicInfoCard';
import { SkeletonLoader } from '@headout/espeon/components/common/SkeletonLoader';

import { similarCollectionsSectionStyles } from '../../styles';

import type { TSimilarCollectionsSectionSkeletonProps } from './types';

export const SimilarCollectionsSectionSkeleton = ({
	isMobile = false,
}: TSimilarCollectionsSectionSkeletonProps) => {
	const styles = similarCollectionsSectionStyles();
	const skeletonCount = isMobile ? 3 : 6;
	const headingWidth = isMobile ? 200 : 300;
	const headingHeight = isMobile ? 24 : 32;

	return (
		<Box as='section' className={styles.bgContainer}>
			<Box className={styles.skeletonContainer}>
				{/* Heading skeleton */}
				<Box
					className={styles.skeletonHeading}
					width={headingWidth}
					height={headingHeight}
				>
					<SkeletonLoader
						width={headingWidth}
						height={headingHeight}
						viewBox={`0 0 ${headingWidth} ${headingHeight}`}
					>
						<rect
							x='0'
							y='0'
							rx='4'
							ry='4'
							width={headingWidth}
							height={headingHeight}
						/>
					</SkeletonLoader>
				</Box>

				{/* Cards skeleton */}
				<Box className={styles.skeletonWrapper}>
					{Array.from({ length: skeletonCount }).map((_, index) => (
						<Box key={`skeleton-${index}`} className={styles.slide}>
							<CollectionBasicInfoCardSkeleton
								isMobile={isMobile}
							/>
						</Box>
					))}
				</Box>
			</Box>
		</Box>
	);
};
