import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../conditional';

import Accordion from './accordion';
import RichContent, { TitleTextCombo } from './richContent';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 3.2rem;
`;

const FlattenedAccordionWrapper = styled.div`
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 1.2rem;
	}
`;

type Props = {
	accordions?: any[];
	heading?: string;
	useSchema?: boolean;
	isNested?: boolean;
	isTextBlock?: boolean;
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
}: Props) => {
	const headingComponent = (
		<Conditional if={heading}>
			<TitleTextCombo noMargin>
				{typeof heading === 'string' ? (
					<h2>{heading}</h2>
				) : (
					<RichContent render={heading} />
				)}
			</TitleTextCombo>
		</Conditional>
	);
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
			<Accordion content={contentComponent} heading={headingComponent} />
		);
	}

	return (
		<Wrapper>
			{headingComponent}
			{contentComponent}
		</Wrapper>
	);
};

export default LegacyAccordion;
