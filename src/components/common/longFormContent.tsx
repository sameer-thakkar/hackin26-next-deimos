import React from 'react';
import PropTypes from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import LazyComponent from 'Components/common/lazyComponent';

import {
	convertRichTextToAccordion,
	extractH2AsAccordionFromRichText,
} from 'Utils/prismicUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import sliceHandler from './slices/sliceHandler';

export const LongformWrapper = styled.div`
	font-size: 10px;
	display: grid;
	grid-row-gap: 1.5rem;
	padding-top: 4.5rem;

	& > .accordion_row:last-child,
	& > .accordion:last-child,
	& > .faq_row:last-child {
		padding-bottom: 1.5rem;
		border-bottom: 0.0625rem solid ${colors.GREY.E2};
	}

	@media (max-width: 768px) {
		padding: 0 1.5rem 3rem;
	}
`;

const LongFormContent = ({
	// @ts-expect-error TS(7031): Binding element 'slices' implicitly has an 'any' t... Remove this comment to see the full error message
	slices,
	entityDisplayName = '',
	lfcSuffixOverride = '',
	wrapInFAQSchema = false,
	shouldOpenFirstAccordionPanel = false,
	className = '',
}) => {
	const finalSlices = slices.reduce((acc: any, slice: any, index: any) => {
		if (slice.slice_type.startsWith('rich_text')) {
			let extractedSlices;
			try {
				extractedSlices = extractH2AsAccordionFromRichText(
					slice,
					// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
					index,
				);
			} catch (sliceExtractionError) {
				extractedSlices = [slice];
			}

			return [...acc, ...extractedSlices];
		}
		return [...acc, slice];
	}, []);

	// Interim Fix: If First slice is a richtext (i.e orphan text block), convert it into an accordion
	// and hardcode its heading as `<collectionName> Guide` as specified by content team.
	if (finalSlices[0]?.slice_type?.startsWith?.('rich_text')) {
		const fallbackHeading = lfcSuffixOverride
			? `${entityDisplayName} ${lfcSuffixOverride}`
			: strings.formatString(
					strings.LFC_FALLBACK_SUFFIX,
					entityDisplayName,
			  );
		const modifiedSlice = convertRichTextToAccordion(
			finalSlices[0],
			fallbackHeading,
		);
		finalSlices.splice(0, 1, modifiedSlice);
	}

	const dynamicProps = {
		...(wrapInFAQSchema && {
			itemType: 'https://schema.org/FAQPage',
			itemScope: true,
		}),
	};

	return (
		<LongformWrapper
			className={`long-form-wrapper${className ? ` ${className}` : ''}`}
			{...dynamicProps}
		>
			{finalSlices
				.map((slice: any, index: any) => (
					<LazyComponent key={`${slice.slice_type}_${index}`}>
						{sliceHandler(slice, {
							wrapInFAQSchema,
							isAccordionPanelOpen:
								index === 0 && shouldOpenFirstAccordionPanel,
						})}
					</LazyComponent>
				))
				.filter((slice: any) => !!slice)}
		</LongformWrapper>
	);
};

LongFormContent.prototype = {
	slices: PropTypes.array,
	parentProps: PropTypes.any,
};

export default LongFormContent;
