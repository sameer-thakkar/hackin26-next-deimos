// Node Modules
import React from 'react';
import styled from 'styled-components';

// Slices
import TabWrapper from 'Components/common/slices/tabWrapper';
import Tab from 'Components/common/slices/tab';
import AccordionGroup from 'Components/common/slices/accordionGroup';
import RichTextBox from 'Components/common/slices/richTextBox';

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
	min-width: 100rem;
	max-width: 120rem;
	margin: auto;
	width: 100%;
	@media (max-width: 768px) {
		min-width: calc(100vw - 40px);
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
