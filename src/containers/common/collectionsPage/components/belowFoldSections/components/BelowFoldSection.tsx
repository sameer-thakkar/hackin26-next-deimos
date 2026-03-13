import React, { memo, useMemo } from 'react';

import { Box } from '@headout/eevee';

import type {
	TBelowFoldSectionConfig,
	TBelowFoldSectionsProps,
} from 'Containers/common/collectionsPage/components/belowFoldSections/types';

import LazyComponent from 'Components/common/lazyComponent';

/**
 * Renders a single below-fold section with lazy loading
 */
export const BelowFoldSection = memo(
	({
		section,
		collectionId,
		isMobile,
		fetchRef,
		lang,
	}: {
		section: TBelowFoldSectionConfig;
		collectionId: string;
		isMobile: boolean;
		fetchRef?: TBelowFoldSectionsProps['fetchRef'];
		lang?: string;
	}) => {
		const {
			Component,
			Skeleton,
			sectionHeading,
			skeletonCardCount,
			usesSharedFetchRef,
			componentProps,
			placeholderHeight,
			wrapperClassName,
			overrideStyles,
		} = section;

		const loader = useMemo(
			() =>
				Skeleton ? (
					<Skeleton
						isMobile={isMobile}
						skeletonCardCount={skeletonCardCount}
					/>
				) : undefined,
			[Skeleton, isMobile, skeletonCardCount],
		);

		const content = useMemo(
			() => (
				<Component
					collectionId={collectionId}
					isMobile={isMobile}
					heading={sectionHeading}
					lang={lang}
					{...(usesSharedFetchRef && fetchRef ? { fetchRef } : {})}
					{...(overrideStyles ? { overrideStyles } : {})}
					{...componentProps}
				/>
			),
			[
				Component,
				collectionId,
				isMobile,
				sectionHeading,
				lang,
				usesSharedFetchRef,
				fetchRef,
				overrideStyles,
				componentProps,
			],
		);

		const lazyContent = (
			<LazyComponent
				loader={loader}
				placeHolderHeight={placeholderHeight}
			>
				{content}
			</LazyComponent>
		);

		if (wrapperClassName) {
			return <Box className={wrapperClassName}>{lazyContent}</Box>;
		}

		return lazyContent;
	},
);

BelowFoldSection.displayName = 'BelowFoldSection';
