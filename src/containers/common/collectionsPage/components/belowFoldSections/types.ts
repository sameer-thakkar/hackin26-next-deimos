import type { MutableRefObject } from 'react';

import type { TIntlAdapter } from 'I18n/types';

/**
 * Configuration for a below-fold section
 */
export type TBelowFoldSectionConfig = {
	/** Unique identifier for the section */
	id: string;
	/**
	 * The section component to render.
	 * Uses `any` because each section has different props and TypeScript
	 * doesn't allow assigning ComponentType<SpecificProps> to a shared base type.
	 */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	Component: React.ComponentType<any>;
	/** The skeleton component for loading state */
	Skeleton?: React.ComponentType<{
		isMobile: boolean;
		skeletonCardCount?: number;
	}>;
	/** Static heading text for the section */
	sectionHeading?: string;
	/** Number of cards for skeleton rendering */
	skeletonCardCount?: number;
	/** Whether this section uses the shared fetchRef for POI data */
	usesSharedFetchRef?: boolean;
	/** Whether to render this section */
	condition?: boolean;
	/** Placeholder height when no skeleton is provided */
	placeholderHeight?: string;
	/** Props to pass to the component */
	componentProps?: Record<string, unknown>;
	/** CSS class name for the wrapper Box element */
	wrapperClassName?: string;
	/** Override styles to pass to the component */
	overrideStyles?: Record<string, unknown>;
};

export type TBelowFoldSectionIntl = Pick<TIntlAdapter, 't'>;

export type TGetDesktopSectionsParams = {
	similarCollectionsHeading: string;
	cityCode: string | undefined;
	isDayTripCollection: boolean;
	shouldShowBlogSection: boolean;
	secondaryCityCode?: string;
	intl: TBelowFoldSectionIntl;
};

export type TGetMobileSectionsParams = {
	similarCollectionsHeading: string;
	cityCode: string | undefined;
	isDayTripCollection: boolean;
	shouldShowBlogSection: boolean;
	secondaryCityCode?: string;
	intl: TBelowFoldSectionIntl;
};

export type TGetEntertainmentSectionsParams = {
	similarCollectionsHeading: string;
	cityCode: string | undefined;
	isMobile: boolean;
	intl: TBelowFoldSectionIntl;
};

/**
 * Props for the BelowFoldSections component
 */
export type TBelowFoldSectionsProps = {
	/** Array of section configurations */
	sections: TBelowFoldSectionConfig[];
	/** Collection ID */
	collectionId: string;
	/** Whether rendering on mobile */
	isMobile: boolean;
	/** Shared fetch ref for POI data */
	fetchRef?: MutableRefObject<boolean>;
	/** Language code */
	lang?: string;
	/** Custom class name wrapper */
	className?: string;
};
