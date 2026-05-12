import { Box } from '@headout/eevee';
import { CollectionBasicInfoCardSkeleton } from '@headout/espeon/components/CollectionBasicInfoCard';

import { ProductPageSectionSkeleton } from 'Containers/common/productPage/components/ProductPageSectionSkeleton';

import {
	backgroundStyles,
	cardStyles,
	contentStyles,
	sectionStyles,
} from './styles';
import type { TProductTopAttractionsSectionSkeletonProps } from './types';

export const ProductTopAttractionsSectionSkeleton = ({
	hasTransparentBackground = false,
	isMobile = false,
}: TProductTopAttractionsSectionSkeletonProps) => {
	const skeletonCount = isMobile ? 3 : 4;

	return (
		<Box
			as='section'
			className={backgroundStyles({
				hasTransparentBackground,
			})}
		>
			<ProductPageSectionSkeleton
				isMobile={isMobile}
				overrideStyles={{
					content: contentStyles,
					root: sectionStyles,
				}}
			>
				{Array.from({ length: skeletonCount }).map((_, index) => (
					<Box
						key={`top-attraction-skeleton-${index}`}
						className={cardStyles}
					>
						<CollectionBasicInfoCardSkeleton isMobile={isMobile} />
					</Box>
				))}
			</ProductPageSectionSkeleton>
		</Box>
	);
};
