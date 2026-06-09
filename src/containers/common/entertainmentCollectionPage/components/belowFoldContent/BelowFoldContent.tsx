import { useMemo } from 'react';
import dynamic from 'next/dynamic';

import { Box } from '@headout/eevee';

import {
	BelowFoldSections,
	getEntertainmentSections,
} from 'Containers/common/collectionsPage/components/belowFoldSections';

import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { DEFAULT_LANG } from 'Constants/constants';

import { belowFoldContentStyles } from './styles';
import type { TBelowFoldContentProps } from './types';

const Blocks = dynamic(() =>
	import(
		/* webpackChunkName: "longformBlocks" */ 'Components/common/longformBlocks'
	).then(mod => mod.default),
);

const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "download-section" */ 'Components/common/downloadAppSection'
		),
);

const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "why-headout-strip" */ 'Components/mobile/whyHeadoutStrip'
		),
);

const HowHOWorksCarouselSlice = dynamic(() =>
	import(
		/* webpackChunkName: "howHOWorksCarouselSlice" */ 'Components/common/howHOWorksCarouselSlice'
	).then(mod => mod.default),
);

const BreadCrumb = dynamic(
	() =>
		import(
			/* webpackChunkName: "BreadCrumb" */ 'Components/common/breadCrumb'
		),
);

export const BelowFoldContent = ({
	collectionId,
	isMobile,
	hideHeadoutCarousel = false,
	hideDownloadSection = false,
	hideWhyHeadoutStrip = false,
	payloadLongFormContent,
	primaryCityCode,
	primaryCityDisplayName,
	breadcrumbLinkTexts = [],
	breadcrumbLinkUrls = [],
}: TBelowFoldContentProps) => {
	const intl = useIntlAdapter();
	const lang = useAppSelector(getCurrentLanguageCode);
	const shouldShowHeadoutBranding =
		lang === DEFAULT_LANG && !hideHeadoutCarousel;
	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	const styles = belowFoldContentStyles();

	const similarCollectionsHeading = useMemo(
		() =>
			String(
				intl.formatMessage(
					'TOP_ATTRACTION.SIMILAR_COLLECTION',
					primaryCityDisplayName || '',
				),
			),
		[intl, primaryCityDisplayName],
	);

	const sections = useMemo(
		() =>
			getEntertainmentSections({
				similarCollectionsHeading,
				cityCode: primaryCityCode,
				isMobile,
				intl,
			}),
		[similarCollectionsHeading, primaryCityCode, isMobile, intl],
	);

	return (
		<Box className={styles.root}>
			<BelowFoldSections
				sections={sections}
				collectionId={collectionId}
				isMobile={isMobile}
				className={styles.belowFoldSections}
			/>

			<Box className={styles.contentContainer}>
				<Conditional if={payloadBlocks?.length}>
					<LazyComponent placeHolderHeight='24rem'>
						<Blocks blocks={payloadBlocks} />
					</LazyComponent>
				</Conditional>

				<Conditional if={shouldShowHeadoutBranding}>
					<LazyComponent placeHolderHeight='417px'>
						<HowHOWorksCarouselSlice
							isMobile={isMobile}
							sectionViewedEvent={
								ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED
							}
						/>
					</LazyComponent>
				</Conditional>

				<LazyComponent>
					<Box className={styles.breadCrumbContainer}>
						<BreadCrumb
							linkTexts={breadcrumbLinkTexts}
							linkUrls={breadcrumbLinkUrls}
							isMobile={isMobile}
						/>
					</Box>
				</LazyComponent>
			</Box>

			<Conditional if={!hideDownloadSection}>
				<LazyComponent>
					<DownloadAppSection />
				</LazyComponent>
			</Conditional>

			<Conditional if={isMobile && !hideWhyHeadoutStrip}>
				<LazyComponent>
					<WhyHeadoutStrip />
				</LazyComponent>
			</Conditional>
		</Box>
	);
};
