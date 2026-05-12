import { Box } from '@headout/eevee';
import { SliceThingsToDoSectionSkeleton } from '@headout/espeon/components/SliceThingsToDoSection';

import { rootStyles } from './styles';
import type { TProductThingsToDoSectionSkeletonProps } from './types';

export const ProductThingsToDoSectionSkeleton = ({
	isMobile = false,
	showStarredCategories = false,
}: TProductThingsToDoSectionSkeletonProps) => {
	const styles = rootStyles();

	return (
		<Box className={styles}>
			<SliceThingsToDoSectionSkeleton
				isMobile={isMobile}
				showStarredCategories={showStarredCategories}
				showHeading
			/>
		</Box>
	);
};
