/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Accordion from 'Components/common/slices/accordion';

import TYPE_LABELS from 'Static/typography/labels';

import RichContent, { TitleTextCombo } from './richContent';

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
