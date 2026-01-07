// Node Modules
import React from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { LFC_SLICE_TYPES } from 'Constants/constants';

// Slices
const TabWrapper = dynamic(
	() =>
		import(
			/* webpackChunkName: "TabWrapper" */ 'Components/common/slices/tabWrapper'
		),
);
const Tab = dynamic(
	() => import(/* webpackChunkName: "Tab" */ 'Components/common/slices/tab'),
);
const LegacyAccordion = dynamic(
	() =>
		import(
			/* webpackChunkName: "LegacyAccordion" */ 'Components/common/slices/legacyAccordion'
		),
);
const RichTextBox = dynamic(
	() =>
		import(
			/* webpackChunkName: "RichTextBox" */ 'Components/common/slices/richTextBox'
		),
);
const AccordionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "AccordionSection" */ 'Components/common/slices/accordionSection'
		),
);
const FaqRow = dynamic(
	() =>
		import(
			/* webpackChunkName: "FaqRow" */ 'Components/common/slices/faqRow'
		),
);

// Track accordion/tab expansion
const trackInfoSectionExpanded = (sectionName: string) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.INFO_SECTION_EXPANDED,
		[ANALYTICS_PROPERTIES.SECTION]: sectionName,
	});
};

// @ts-expect-error TS(7006): Parameter 'slice' implicitly has an 'any' type.
const getSlice = (slice, props = {}) => {
	const { slice_type, primary, items, slices = {} } = slice;
	// @ts-expect-error TS(2339): Property 'isNested' does not exist on type '{}'.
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
					onSectionExpanded={trackInfoSectionExpanded}
				/>
			);
		case LFC_SLICE_TYPES.TAB:
			return (
				<Tab
					slices={slices}
					title={primary.title}
					// @ts-expect-error TS(2322): Type '{ slices: any; title: any; isDefault: boolea... Remove this comment to see the full error message
					isDefault={primary.is_default === 'Yes'}
					sliceProps={props}
					onSectionExpanded={trackInfoSectionExpanded}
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
					onSectionExpanded={trackInfoSectionExpanded}
				/>
			);
		case LFC_SLICE_TYPES.ACCORDION_ROW:
			return (
				<AccordionSection
					useSchema={(props as any)?.wrapInFAQSchema}
					body={items}
					heading={primary.heading}
					isAccordionPanelOpen={isAccordionPanelOpen}
					onSectionExpanded={trackInfoSectionExpanded}
				/>
			);
		case LFC_SLICE_TYPES.FAQ_ROW:
			return (
				<FaqRow
					items={items}
					heading={primary.heading}
					onSectionExpanded={trackInfoSectionExpanded}
				/>
			);
		default:
			return null;
	}
};
const Wrapper = styled.div`
	min-width: 62.5rem;
	max-width: 75rem;
	margin: auto;
	width: 100%;
	@media (max-width: 768px) {
		min-width: calc(100vw - 3rem);
		padding: 0;
	}
`;

const sliceHandler = (slice: any, sliceProps: any) => {
	const sliceComponent = getSlice(slice, sliceProps);
	return sliceComponent ? (
		<Wrapper className={`slice-wrapper ${slice.slice_type}`}>
			{sliceComponent}
		</Wrapper>
	) : null;
};

export default sliceHandler;
