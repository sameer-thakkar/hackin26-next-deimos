import { Box } from '@headout/eevee';
import { VerticalProductCardShimmer } from '@headout/espeon/components/VerticalProductCard';

import { CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW } from 'Containers/common/entertainmentCollectionPage/constants';

import Conditional from 'Components/common/conditional';
import SkeletonLoader from 'Components/common/skeletonLoader';

import { childCollectionSectionStylesRecipe, shimmerRowStyles } from './styles';
import type { TChildCollectionSectionSkeletonProps } from './types';

export const ChildCollectionSectionSkeleton = ({
	isMobile = false,
	showTitle = true,
}: TChildCollectionSectionSkeletonProps) => {
	const shimmerCardsCount = isMobile
		? CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.mobile
		: CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.desktop;

	const shimmerCards = Array.from(
		{ length: shimmerCardsCount },
		(_, index) => (
			<VerticalProductCardShimmer
				key={`child-collection-shimmer-${index}`}
			/>
		),
	);

	const styles = childCollectionSectionStylesRecipe();

	return (
		<Box className={styles.root}>
			<Conditional if={showTitle}>
				<Box className={styles.titleContainer}>
					<SkeletonLoader
						width={isMobile ? '10.5rem' : '14rem'}
						height={isMobile ? '1.5rem' : '2rem'}
					/>
				</Box>
			</Conditional>
			<Box className={shimmerRowStyles}>{shimmerCards}</Box>
		</Box>
	);
};
