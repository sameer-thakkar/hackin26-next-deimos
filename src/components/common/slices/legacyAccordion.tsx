import { useMemo } from 'react';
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

const FlattenedAccordionWrapper = styled.div`
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.75rem;
	}
`;

type Props = {
	accordions?: any[];
	heading?: string;
	useSchema?: boolean;
	isNested?: boolean;
	isTextBlock?: boolean;
	onSectionExpanded?: (sectionName: string) => void;
};

/**
 * @deprecated This Component exists only for supporting old posts on Prismic.
 * All new updates to accordion needs to be made to Accordion Section component.
 * @param {*} props
 * @returns
 */
const LegacyAccordion = ({
	accordions,
	heading,
	useSchema,
	isNested,
	onSectionExpanded,
}: Props) => {
	const headingText = useMemo(
		() => extractInnerTextFromHTMLString(heading ?? ''),
		[heading],
	);

	const handleAccordionChange = (collapsed: boolean) => {
		// Track when accordion is expanded (collapsed becomes false)
		if (!collapsed) {
			onSectionExpanded?.(headingText);
		}
	};
	const contentComponent = (
		<Wrapper
			{...(useSchema && {
				itemType: 'https://schema.org/FAQPage',
				itemScope: true,
			})}
		>
			{accordions?.map((accordion, index) => {
				return (
					<FlattenedAccordionWrapper
						key={index}
						{...(useSchema && {
							itemProp: 'mainEntity',
							itemType: 'https://schema.org/Question',
							itemScope: true,
						})}
					>
						<h3
							{...(useSchema && {
								itemProp: 'name',
							})}
						>
							{accordion.heading}
						</h3>
						<div
							{...(useSchema && {
								itemProp: 'acceptedAnswer',
								itemType: 'https://schema.org/Answer',
								itemScope: true,
							})}
						>
							<span
								{...(useSchema && {
									itemProp: 'text',
								})}
							>
								<RichContent render={accordion.content} />
							</span>
						</div>
					</FlattenedAccordionWrapper>
				);
			})}
		</Wrapper>
	);

	if (!isNested) {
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
						useSchema={useSchema}
						onChange={handleAccordionChange}
					>
						{contentComponent}
					</Accordion.Item>
				</Accordion.Root>
			</Box>
		);
	}
};

export default LegacyAccordion;
