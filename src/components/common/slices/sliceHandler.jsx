// Node Modules
import React from 'react';
import styled from 'styled-components';
// Slices
import TabWrapper from 'Components/common/slices/tabWrapper';
import Tab from 'Components/common/slices/tab';
import LegacyAccordion from 'Components/common/slices/legacyAccordion';
import RichTextBox from 'Components/common/slices/richTextBox';
import AccordionSection from 'Components/common/slices/accordionSection';
import FaqRow from 'Components/common/slices/faqRow';
// Constants
import { LFC_SLICE_TYPES } from 'Constants/constants';

const getSlice = (slice, props = {}) => {
	const { slice_type, primary, items, slices = {} } = slice;
	const { isNested, isAccordionPanelOpen = false } = props;
	switch (slice_type) {
		case LFC_SLICE_TYPES.RICH_TEXT:
		case LFC_SLICE_TYPES.RICH_TEXT_ONLY:
			return <RichTextBox items={items} {...primary} />;
		case LFC_SLICE_TYPES.TAB_WRAPPER:
			return (
				<TabWrapper
					slices={slices}
					heading={primary.title}
					sliceProps={props}
					description={primary.description}
				/>
			);
		case LFC_SLICE_TYPES.TAB:
			return (
				<Tab
					slices={slices}
					title={primary.title}
					isDefault={primary.is_default === 'Yes'}
					sliceProps={props}
				/>
			);
		case LFC_SLICE_TYPES.ACCORDION:
			return (
				<LegacyAccordion
					accordions={items}
					heading={primary.heading}
					useSchema={primary.use_faq_schema}
					isNested={isNested}
					isTextBlock
				/>
			);
		case LFC_SLICE_TYPES.ACCORDION_ROW:
			return (
				<AccordionSection
					useSchema={props?.wrapInFAQSchema}
					body={items}
					heading={primary.heading}
					isAccordionPanelOpen={isAccordionPanelOpen}
				/>
			);
		case LFC_SLICE_TYPES.FAQ_ROW:
			return <FaqRow items={items} heading={primary.heading} />;
		default:
			return null;
	}
};
const Wrapper = styled.div`
	min-width: 100rem;
	max-width: 120rem;
	margin: auto;
	width: 100%;
	@media (max-width: 768px) {
		min-width: calc(100vw - 4.8rem);
		padding: 0;
	}
`;

const sliceHandler = (slice, sliceProps, isAmp) => {
	const sliceComponent = getSlice(slice, sliceProps, isAmp);
	return sliceComponent ? (
		<Wrapper className={`slice-wrapper ${slice.slice_type}`}>
			{sliceComponent}
		</Wrapper>
	) : null;
};

export default sliceHandler;
