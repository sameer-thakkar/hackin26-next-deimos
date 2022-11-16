import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import sliceHandler from './sliceHandler';
import { RichText } from 'prismic-reactjs';
import Accordion from 'Components/common/slices/accordion';
import RichContent, { H2, Paragraph, TitleTextCombo } from './richContent';
import PropTypes from 'prop-types';
import Conditional from '../conditional';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledTabWrapper = styled.div`
	display: grid;
	grid-row-gap: 2.4rem;
	line-height: 1.5;
	max-width: 90%;
	.tabs {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: auto;
		margin-top: 0.8rem;
		grid-column-gap: 2.4rem;
		border-bottom: 0.1rem solid #ebebeb;
		justify-content: left;
	}
	h1,
	h2,
	h3,
	h4,
	h5,
	h6 {
		margin: 0;
		margin-bottom: 1.6rem;
	}
	ul {
		margin-bottom: 2.4rem;
	}
	.tabs {
		h3 {
			margin-bottom: 0;
		}
	}
	${TitleTextCombo} {
		grid-row-gap: 1.6rem;
		h2 {
			margin-bottom: 0;
		}
	}
	@media (max-width: 768px) {
		.tabs {
			overflow-x: scroll;
			grid-auto-columns: max-content;
		}
		h1,
		h2,
		h3,
		h4,
		h5,
		h6 {
			margin-bottom: 0.5em;
		}
		.tabs {
			font-size: 1.5em;
			grid-column-gap: 2em;
			h3 {
				margin-bottom: 0;
			}
		}
		.tab-content-wrap {
			max-width: unset;
		}
	}
`;

const StyledTab = styled.div`
	cursor: pointer;
	padding-bottom: 1.4rem;
	display: block;
	width: 100%;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	${({ isActive }) => {
		return isActive
			? `
					color: ${colors.BRAND_COLORS.PURPS};
					border-bottom: 0.1rem solid;
				`
			: ``;
	}}
`;

const TabWrapper = props => {
	const {
		heading,
		slices,
		sliceProps: parentSliceProps,
		description,
	} = props;
	const defaultTab = slices.findIndex(
		slice => slice.primary.is_default === 'Yes',
	);
	let modifiedSlices = slices.map((slice, index) => {
		return { ...slice, index };
	});
	const [activeTabId, setActiveTab] = React.useState(
		defaultTab > -1 ? defaultTab : 0,
	);
	let sliceProps = {
		activeTabId,
		...parentSliceProps,
	};
	const hasDescription = RichText.asText(description).length > 1;
	const headingComponent = (
		<TitleTextCombo noMargin={true}>
			<H2 noMargin={true}>{heading}</H2>
		</TitleTextCombo>
	);
	const contentComponent = (
		<StyledTabWrapper>
			<Conditional if={heading || hasDescription}>
				{hasDescription ? <RichContent render={description} /> : null}
			</Conditional>
			<div className='tabs'>
				{slices.map((slice, index) => {
					return (
						<StyledTab
							as='h3'
							key={index}
							isActive={activeTabId === index}
							onClick={() => setActiveTab(index)}
						>
							{slice.primary.title}
						</StyledTab>
					);
				})}
			</div>
			<div className='tab-content-wrap'>
				{slices.map((slice, tabIndex) => {
					return sliceHandler(slice, {
						...sliceProps,
						isActive: tabIndex === activeTabId,
					});
				})}
			</div>
		</StyledTabWrapper>
	);

	return <Accordion content={contentComponent} heading={headingComponent} />;
};

TabWrapper.propTypes = {
	heading: PropTypes.string,
	slices: PropTypes.array,
	sliceProps: PropTypes.any,
	description: PropTypes.any,
};

export default TabWrapper;
