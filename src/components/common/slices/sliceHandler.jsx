import React from 'react';
import styled from 'styled-components';

// Slices
import TabWrapper from './tabWrapper';
import Tab from './tab';
import AccordionGroup from './accordionGroup';
import RichTextBox from './richTextBox';

const getSlice = (slice, props = {}) => {
	const { slice_type, primary, items, slices = {} } = slice;
	switch (slice_type) {
		case 'rich_text':
		case 'rich_text_only':
			return <RichTextBox items={items} />;
		case 'tab_wrapper':
			return (
				<TabWrapper
					slices={slices}
					heading={primary.title}
					sliceProps={props}
					description={primary.description}
				/>
			);
		case 'tab':
			return (
				<Tab
					slices={slices}
					title={primary.title}
					isDefault={primary.is_default === 'Yes'}
					sliceProps={props}
				/>
			);
		case 'accordion':
			return (
				<AccordionGroup
					accordions={items}
					heading={primary.heading}
					useSchema={primary.use_faq_schema}
				/>
			);
		default:
			return null;
	}
};
const Wrapper = styled.div`
	max-width: 138rem;
	min-width: 120rem;
	margin: auto;
	width: 100%;
	@media (max-width: 768px) {
		min-width: unset;
		padding: 0;
	}
`;

const sliceHandler = (slice, sliceProps) => {
	const sliceComponent = getSlice(slice, sliceProps);
	return sliceComponent ? (
		<Wrapper className={`slice-wrapper ${slice.slice_type}`}>
			{sliceComponent}
		</Wrapper>
	) : null;
};

export default sliceHandler;
