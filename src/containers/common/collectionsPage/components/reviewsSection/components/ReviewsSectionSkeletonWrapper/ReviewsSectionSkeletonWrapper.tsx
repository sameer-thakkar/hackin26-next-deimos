import { Box } from '@headout/eevee';
import { ReviewsSectionSkeleton } from '@headout/espeon/components/ReviewsSection';

import { collectionReviewsSectionRecipe } from 'Containers/common/collectionsPage/components/reviewsSection/styles';

import type { TReviewsSectionSkeletonWrapperProps } from './types';

export const ReviewsSectionSkeletonWrapper = ({
	isMobile,
}: TReviewsSectionSkeletonWrapperProps) => {
	const styles = collectionReviewsSectionRecipe();

	return (
		<Box as='section' className={styles.root}>
			<ReviewsSectionSkeleton isMobile={isMobile} />
		</Box>
	);
};
