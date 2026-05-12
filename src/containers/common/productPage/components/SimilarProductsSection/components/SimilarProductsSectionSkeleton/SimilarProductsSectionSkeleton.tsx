import { Box } from '@headout/eevee';
import { HorizontalProductCardSkeleton } from '@headout/espeon/components/HorizontalProductCard/HorizontalProductCardSkeleton';

import { ProductPageSectionSkeleton } from 'Containers/common/productPage/components/ProductPageSectionSkeleton';

import {
	desktopCardListStyles,
	desktopSectionContainerStyles,
	mobileContentStyles,
	mobileSectionContainerHiddenStyles,
	mobileSectionContainerStyles,
} from './styles';
import type { TSimilarProductsSectionSkeletonProps } from './types';

export const SimilarProductsSectionSkeleton = ({
	isInWebviewMode = false,
	isMobile = false,
}: TSimilarProductsSectionSkeletonProps) => {
	if (isMobile) {
		return (
			<Box
				className={
					isInWebviewMode
						? mobileSectionContainerHiddenStyles
						: mobileSectionContainerStyles
				}
			>
				<ProductPageSectionSkeleton
					isMobile
					overrideStyles={{
						content: mobileContentStyles,
					}}
				>
					<HorizontalProductCardSkeleton isMobile />
				</ProductPageSectionSkeleton>
			</Box>
		);
	}

	return (
		<Box className={desktopSectionContainerStyles}>
			<ProductPageSectionSkeleton
				overrideStyles={{
					content: desktopCardListStyles,
				}}
			>
				{Array.from({ length: 4 }).map((_, index) => (
					<HorizontalProductCardSkeleton
						key={`similar-product-skeleton-${index}`}
					/>
				))}
			</ProductPageSectionSkeleton>
		</Box>
	);
};
