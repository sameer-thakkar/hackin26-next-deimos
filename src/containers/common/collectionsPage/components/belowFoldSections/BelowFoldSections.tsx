import React from 'react';

import { Box } from '@headout/eevee';

import { BelowFoldSection } from 'Containers/common/collectionsPage/components/belowFoldSections/components/BelowFoldSection';

import type { TBelowFoldSectionsProps } from './types';

/**
 * Renders all below-fold sections with lazy loading and skeleton states
 *
 * @example
 * ```tsx
 * <BelowFoldSections
 *   sections={[
 *     {
 *       id: 'proTips',
 *       Component: ProTipsSection,
 *       Skeleton: ProTipsSectionSkeletonWrapper,
 *       sectionHeading: intl.t('PRO_TIPS_TO_PICK'),
 *       skeletonCardCount: 3,
 *       usesSharedFetchRef: true,
 *     },
 *   ]}
 *   collectionId="123"
 *   isMobile={false}
 *   fetchRef={collectionPoisFetchRef}
 * />
 * ```
 */
export const BelowFoldSections = ({
	sections,
	collectionId,
	isMobile,
	fetchRef,
	lang,
	className,
}: TBelowFoldSectionsProps) => {
	return (
		<Box className={className}>
			{sections
				.filter(section => section.condition !== false)
				.map(section => (
					<BelowFoldSection
						key={section.id}
						section={section}
						collectionId={collectionId}
						isMobile={isMobile}
						fetchRef={fetchRef}
						lang={lang}
					/>
				))}
		</Box>
	);
};
