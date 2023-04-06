import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Accordion from 'Components/common/slices/accordion';

import TYPE_LABELS from 'Static/typography/labels';

import RichContent, { TitleTextCombo } from './richContent';

const Wrapper = styled.div`
	width: 100%;
	display: grid;
	grid-row-gap: 3.2rem;
`;

const FaqItemWrapper = styled.div`
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 1.2rem;
	}
`;

type Props = {
	items?: any[];
	heading?: string;
};

const FaqRow = ({ items, heading }: Props) => {
	return (
		<Accordion
			heading={
				heading ? (
					<TitleTextCombo noMargin>
						{typeof heading === 'string' ? (
							<h2>{heading}</h2>
						) : (
							<RichContent render={heading} />
						)}
					</TitleTextCombo>
				) : null
			}
			content={
				<Wrapper>
					{items?.map((faqItem, index) => {
						return (
							<FaqItemWrapper key={index}>
								<h3>{faqItem.question}</h3>
								<div>
									<span>
										<RichContent render={faqItem.answer} />
									</span>
								</div>
							</FaqItemWrapper>
						);
					})}
				</Wrapper>
			}
		/>
	);
};

export default FaqRow;
