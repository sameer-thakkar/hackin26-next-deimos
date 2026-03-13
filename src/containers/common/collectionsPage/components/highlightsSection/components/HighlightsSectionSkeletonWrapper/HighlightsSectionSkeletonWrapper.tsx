import { Box } from '@headout/eevee';
import { HighlightsSectionSkeleton } from '@headout/espeon/components/PoiComponents/HighlightsSection';

import { highlightsSectionStyles } from '../../styles';

import type { THighlightsSectionSkeletonWrapperProps } from './types';

export const HighlightsSectionSkeletonWrapper = ({
	isMobile,
	cardCount = 3,
}: THighlightsSectionSkeletonWrapperProps) => {
	const styles = highlightsSectionStyles();

	return (
		<Box as='section' className={styles.root}>
			<HighlightsSectionSkeleton
				isMobile={isMobile}
				cardCount={cardCount}
			/>
		</Box>
	);
};
