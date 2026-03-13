import { Box } from '@headout/eevee';
import { FunFactsSectionSkeleton } from '@headout/espeon/components/PoiComponents/FunFactsSection';

import { funFactsSectionStyles } from '../../styles';

import type { TFunFactsSectionSkeletonWrapperProps } from './types';

export const FunFactsSectionSkeletonWrapper = ({
	isMobile,
	cardCount = 3,
}: TFunFactsSectionSkeletonWrapperProps) => {
	const styles = funFactsSectionStyles();

	return (
		<Box as='section' className={styles.root}>
			<FunFactsSectionSkeleton
				isMobile={isMobile}
				cardCount={cardCount}
			/>
		</Box>
	);
};
