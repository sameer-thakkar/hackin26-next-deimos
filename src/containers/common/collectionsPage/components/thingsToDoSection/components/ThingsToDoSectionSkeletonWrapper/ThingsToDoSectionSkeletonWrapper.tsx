import { PageSection } from '@headout/espeon/components/common/PageSection';
import { SliceThingsToDoSectionSkeleton } from '@headout/espeon/components/SliceThingsToDoSection';

import { pageSectionOverrideStyles } from 'Containers/common/collectionsPage/components/thingsToDoSection/styles';

import type { TThingsToDoSectionSkeletonWrapperProps } from './types';

export const ThingsToDoSectionSkeletonWrapper = ({
	isMobile,
	showStarredCategories = true,
}: TThingsToDoSectionSkeletonWrapperProps) => {
	const pageSectionStyles = pageSectionOverrideStyles.raw();

	return (
		<PageSection showHeading={false} overrideStyles={pageSectionStyles}>
			<SliceThingsToDoSectionSkeleton
				isMobile={isMobile}
				showStarredCategories={showStarredCategories}
				showHeading
			/>
		</PageSection>
	);
};
