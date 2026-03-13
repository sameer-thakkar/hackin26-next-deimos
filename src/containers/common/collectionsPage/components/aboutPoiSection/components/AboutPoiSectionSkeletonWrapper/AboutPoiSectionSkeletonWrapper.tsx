import { PageSection } from '@headout/espeon/components/common/PageSection';
import { AboutPoiSectionSkeleton } from '@headout/espeon/components/PoiComponents/AboutPoiSection';

import { pageSectionOverrideStyles } from 'Containers/common/collectionsPage/components/aboutPoiSection/styles';

import type { TAboutPoiSectionSkeletonWrapperProps } from './types';

export const AboutPoiSectionSkeletonWrapper = ({
	isMobile,
}: TAboutPoiSectionSkeletonWrapperProps) => {
	const sectionOverrideStyles = pageSectionOverrideStyles.raw();

	return (
		<PageSection showHeading={false} overrideStyles={sectionOverrideStyles}>
			<AboutPoiSectionSkeleton isMobile={isMobile} />
		</PageSection>
	);
};
