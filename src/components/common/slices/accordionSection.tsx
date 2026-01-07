import React, { useMemo } from 'react';
import type { RichTextBlock } from 'prismic-reactjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Accordion } from '@headout/eevee';

import PlatformUtils from 'Utils/platformUtils';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import colors from 'Static/typography/colors';

import RichTextBox from './richTextBox';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 2rem;
	border-top: 1px solid ${colors.GREY.E2};

	button {
		text-align: left;
	}

	button[aria-expanded='false'] {
		padding-bottom: 0;
		transition: padding-bottom 0.2s cubic-bezier(0.6, 0, 0.4, 1);
	}
`;

type Props = {
	body?: any[];
	heading?: string | RichTextBlock[];
	useSchema?: boolean;
	isAccordionPanelOpen?: boolean;
	onSectionExpanded?: (sectionName: string) => void;
};

const AccordionSection = ({
	body,
	useSchema,
	isAccordionPanelOpen = false,
	heading,
	onSectionExpanded,
}: Props) => {
	const headingText = useMemo(
		() =>
			extractInnerTextFromHTMLString(
				typeof heading === 'string'
					? heading
					: heading?.[0]?.text ?? '',
			),
		[heading],
	);

	const handleAccordionChange = (collapsed: boolean) => {
		// Track when accordion is expanded (collapsed becomes false)
		if (!collapsed) {
			onSectionExpanded?.(headingText);
		}
	};

	return (
		<Wrapper>
			<Accordion.Root>
				<Accordion.Item
					flushAlignment
					size={PlatformUtils.isDesktop() ? 'large' : 'medium'}
					title={headingText}
					useSchema={useSchema}
					collapsed={!isAccordionPanelOpen}
					onChange={handleAccordionChange}
				>
					<RichTextBox items={body} />
				</Accordion.Item>
			</Accordion.Root>
		</Wrapper>
	);
};

export default AccordionSection;
