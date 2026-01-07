import type { RichTextBlock } from 'prismic-reactjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Accordion, Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import PlatformUtils from 'Utils/platformUtils';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import TYPE_LABELS from 'Static/typography/labels';

import RichContent from './richContent';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 2rem;
`;

const FaqItemWrapper = styled.div`
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.75rem;
	}
`;

type Props = {
	items?: any[];
	heading?: string | RichTextBlock[];
	onSectionExpanded?: (sectionName: string) => void;
};

const FaqRow = ({ items, heading, onSectionExpanded }: Props) => {
	const headingText =
		typeof heading === 'string' ? heading : heading?.[0]?.text ?? '';

	const handleAccordionChange = (collapsed: boolean) => {
		// Track when accordion is expanded (collapsed becomes false)
		if (!collapsed) {
			onSectionExpanded?.(headingText);
		}
	};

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
					title={extractInnerTextFromHTMLString(headingText)}
					size={PlatformUtils.isDesktop() ? 'large' : 'medium'}
					flushAlignment
					onChange={handleAccordionChange}
				>
					<Wrapper>
						{items?.map((faqItem, index) => {
							return (
								<FaqItemWrapper key={index}>
									<h3>{faqItem.question}</h3>
									<div>
										<RichContent render={faqItem.answer} />
									</div>
								</FaqItemWrapper>
							);
						})}
					</Wrapper>
				</Accordion.Item>
			</Accordion.Root>
		</Box>
	);
};

export default FaqRow;
