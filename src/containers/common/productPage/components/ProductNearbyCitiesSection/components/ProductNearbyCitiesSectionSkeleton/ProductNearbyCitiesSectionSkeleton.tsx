import { Box } from '@headout/eevee';

import { ProductPageSectionSkeleton } from 'Containers/common/productPage/components/ProductPageSectionSkeleton';

import SkeletonLoader from 'Components/common/skeletonLoader';

import {
	cardContentStyles,
	cardStyles,
	contentStyles,
	imageStyles,
	lineStyles,
	sectionStyles,
} from './styles';
import type { TProductNearbyCitiesSectionSkeletonProps } from './types';

export const ProductNearbyCitiesSectionSkeleton = ({
	isMobile = false,
}: TProductNearbyCitiesSectionSkeletonProps) => {
	const skeletonCount = isMobile ? 2 : 6;

	return (
		<ProductPageSectionSkeleton
			isMobile={isMobile}
			overrideStyles={{
				content: contentStyles,
				root: sectionStyles,
			}}
		>
			{Array.from({ length: skeletonCount }).map((_, index) => (
				<Box
					key={`nearby-city-skeleton-${index}`}
					className={cardStyles({ isMobile })}
				>
					<Box className={imageStyles({ isMobile })}>
						<SkeletonLoader
							width='100%'
							height='100%'
							borderRadius={isMobile ? '8px' : '16px'}
						/>
					</Box>
					<Box className={cardContentStyles({ isMobile })}>
						<Box className={lineStyles}>
							<SkeletonLoader
								height={isMobile ? '18px' : '18px'}
								width={isMobile ? '8rem' : '10rem'}
							/>
						</Box>
						<Box className={lineStyles}>
							<SkeletonLoader
								height='14px'
								width={isMobile ? '5rem' : '6rem'}
							/>
						</Box>
					</Box>
				</Box>
			))}
		</ProductPageSectionSkeleton>
	);
};
