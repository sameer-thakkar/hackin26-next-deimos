import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import {
	convertRichTextToAccordion,
	extractH2AsAccordionFromRichText,
} from 'Utils/prismicUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import sliceHandler from './slices/sliceHandler';

const LongformWrapper = styled.div`
	font-size: 10px;
	display: grid;
	grid-row-gap: 2.4rem;
	padding-top: 7.2rem;

	& > .accordion_row:last-child,
	& > .accordion:last-child,
	& > .faq_row:last-child {
		padding-bottom: 2.4rem;
		border-bottom: 0.1rem solid ${colors.GREY.E2};
	}

	@media (max-width: 768px) {
		padding: 0 2.4rem 4.8rem;
	}
`;

const LongFormContent = ({
	slices,
	entityDisplayName = '',
	lfcSuffixOverride = '',
	wrapInFAQSchema = false,
	shouldOpenFirstAccordionPanel = false,
}) => {
	const finalSlices = slices.reduce((acc, slice, index) => {
		if (slice.slice_type.startsWith('rich_text')) {
			let extractedSlices;
			try {
				extractedSlices = extractH2AsAccordionFromRichText(
					slice,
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
		<LongformWrapper {...dynamicProps}>
			{finalSlices
				.map((slice, index) =>
					sliceHandler(slice, {
						wrapInFAQSchema,
						isAccordionPanelOpen:
							index === 0 && shouldOpenFirstAccordionPanel,
					}),
				)
				.filter(slice => !!slice)}
		</LongformWrapper>
	);
};

LongFormContent.prototype = {
	slices: PropTypes.array,
	parentProps: PropTypes.any,
};

export default LongFormContent;
