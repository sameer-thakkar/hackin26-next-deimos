import { memo } from 'react';
import dynamic from 'next/dynamic';

import { Box, Text } from '@headout/eevee';

import { QA_MARKERS } from 'Containers/common/productPage/components/SimilarProductsSection/constants';

import {
	mobileSectionContainerHiddenStyles,
	mobileSectionContainerStyles,
	mobileSectionHeaderStyles,
	mobileSectionTitleStyles,
} from './styles';
import type { TMobileSimilarProductsSectionProps } from './types';

const ProductPageCardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductPageCardGrid' */ 'Components/mobile/productPageCardGrid'
		),
);

export const MobileSimilarProductsSection = memo(
	({
		isInWebviewMode,
		parentIdentifier,
		similarExperiencesTitle,
		similarProductIds,
	}: TMobileSimilarProductsSectionProps) => {
		const mobileSectionContainerClass = isInWebviewMode
			? mobileSectionContainerHiddenStyles
			: mobileSectionContainerStyles;

		return (
			<Box
				as='div'
				className={mobileSectionContainerClass}
				data-qa-marker={QA_MARKERS.SIMILAR_PRODUCTS}
			>
				<Box as='div' className={mobileSectionHeaderStyles}>
					<Text as='h2' className={mobileSectionTitleStyles}>
						{similarExperiencesTitle}
					</Text>
				</Box>
				<ProductPageCardGrid
					// @ts-expect-error TS(2769): No overload matches this call.
					productIds={similarProductIds}
					showCityName={false}
					showMoreText=''
					showMoreLink=''
					shoeMoreLinkHref=''
					horizontal={true}
					parentIdenfitier={parentIdentifier}
				/>
			</Box>
		);
	},
);

MobileSimilarProductsSection.displayName = 'MobileSimilarProductsSection';
