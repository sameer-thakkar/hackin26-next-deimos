import { Box } from '@headout/eevee';
import { ProTipsSectionSkeleton } from '@headout/espeon/components/PoiComponents/ProTipsSection';

import { proTipsSectionStyles } from '../../styles';

import type { TProTipsSectionSkeletonWrapperProps } from './types';

export const ProTipsSectionSkeletonWrapper = ({
	isMobile,
	cardCount = 3,
}: TProTipsSectionSkeletonWrapperProps) => {
	const styles = proTipsSectionStyles();

	return (
		<Box as='section' className={styles.root}>
			<ProTipsSectionSkeleton isMobile={isMobile} cardCount={cardCount} />
		</Box>
	);
};
