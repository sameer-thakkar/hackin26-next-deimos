import { PageSection } from '@headout/espeon/components/common/PageSection';
import { PlanYourVisitSectionSkeleton } from '@headout/espeon/components/PoiComponents/PlanYourVisitSection';

import { pageSectionOverrideStyles } from 'Containers/common/collectionsPage/components/planYourVisitSection/styles';

import type { TPlanYourVisitSectionSkeletonWrapperProps } from './types';

export const PlanYourVisitSectionSkeletonWrapper = ({
	isMobile,
}: TPlanYourVisitSectionSkeletonWrapperProps) => {
	const sectionOverrideStyles = pageSectionOverrideStyles.raw();

	return (
		<PageSection showHeading={false} overrideStyles={sectionOverrideStyles}>
			<PlanYourVisitSectionSkeleton isMobile={isMobile} />
		</PageSection>
	);
};
