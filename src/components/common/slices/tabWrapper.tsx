import React, { useState } from 'react';
import { RichText } from 'prismic-reactjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Accordion, Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { onEnterKeyPress } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../conditional';

import RichContent, { TitleTextCombo } from './richContent';
import sliceHandler from './sliceHandler';

const StyledTabWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.5rem;
	line-height: 1.5;
	max-width: 90%;
	.tabs {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: auto;
		margin-top: 0.5rem;
		grid-column-gap: 1.5rem;
		border-bottom: 0.0625rem solid #ebebeb;
		justify-content: left;
	}
	h1,
	h2,
	h3,
	h4,
	h5,
	h6 {
		margin: 0;
		margin-bottom: 1rem;
	}
	ul {
		margin-bottom: 1.5rem;
	}
	.tabs {
		h3 {
			margin-bottom: 0;
		}
	}
	${TitleTextCombo} {
		grid-row-gap: 1rem;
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
			margin-bottom: 0.3125rem;
		}
		.tabs {
			font-size: 0.9375rem;
			grid-column-gap: 1.25rem;
			h3 {
				margin: 0.125rem 0;
			}
		}
		.tab-content-wrap {
			max-width: unset;
		}
	}
`;

const StyledTab = styled.div<{ isActive?: boolean }>`
	cursor: pointer;
	padding-bottom: 0.875rem;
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
	&:focus-visible {
		outline: 0.125rem solid ${colors.BRAND_COLORS.PURPS};
		border-radius: 0.125rem;
	}
`;

type Props = {
	heading?: string;
	slices?: any[];
	sliceProps?: any;
	description?: any;
	onSectionExpanded?: (sectionName: string) => void;
};

const TabWrapper = (props: Props) => {
	const {
		heading,
		slices,
		sliceProps: parentSliceProps,
		description,
		onSectionExpanded,
	} = props;
	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
	const defaultTab = slices.findIndex(
		slice => slice.primary.is_default === 'Yes',
	);
	const [activeTabId, setActiveTab] = useState(
		defaultTab > -1 ? defaultTab : 0,
	);
	let sliceProps = {
		activeTabId,
		...parentSliceProps,
	};
	const hasDescription = RichText.asText(description).length > 1;

	const headingText = extractInnerTextFromHTMLString(heading ?? '');

	const handleAccordionChange = (collapsed: boolean) => {
		// Track when accordion is expanded (collapsed becomes false)
		if (!collapsed) {
			onSectionExpanded?.(headingText);
		}
	};

	const contentComponent = (
		<StyledTabWrapper>
			<Conditional if={heading || hasDescription}>
				{hasDescription ? <RichContent render={description} /> : null}
			</Conditional>
			<div className='tabs' role='tablist'>
				{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
				{slices.map((slice, index) => {
					const title = slice.primary.title;
					return (
						<StyledTab
							as='h3'
							key={index}
							role='tab'
							tabIndex={0}
							isActive={activeTabId === index}
							aria-selected={activeTabId === index}
							onClick={() => setActiveTab(index)}
							onKeyDown={e =>
								onEnterKeyPress(e, setActiveTab, index)
							}
						>
							{title}
						</StyledTab>
					);
				})}
			</div>
			<div className='tab-content-wrap'>
				{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
				{slices.map((slice, tabIndex) => {
					return sliceHandler(slice, {
						...sliceProps,
						isActive: tabIndex === activeTabId,
					});
				})}
			</div>
		</StyledTabWrapper>
	);

	return (
		<Box
			className={css({
				borderTop: '1px solid',
				borderColor: 'core.grey.300',
				'& button[aria-expanded="false"]': {
					transition:
						'padding-bottom 0.3s cubic-bezier(0.6, 0, 0.4, 1)',
					paddingBottom: '0',
				},
			})}
		>
			<Accordion.Root>
				<Accordion.Item
					title={headingText}
					size={PlatformUtils.isDesktop() ? 'large' : 'medium'}
					flushAlignment
					useSchema
					onChange={handleAccordionChange}
				>
					{contentComponent}
				</Accordion.Item>
			</Accordion.Root>
		</Box>
	);
};

export default TabWrapper;
