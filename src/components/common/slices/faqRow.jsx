import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import RichContent, { TitleTextCombo } from './richContent';

import TYPE_LABELS from 'Static/typography/labels';
import Accordion from 'Components/common/slices/accordion';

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

const FaqRow = ({ items, heading }) => {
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
				<Wrapper itemType='https://schema.org/FAQPage' itemScope={true}>
					{items?.map((faqItem, index) => {
						return (
							<FaqItemWrapper
								key={index}
								itemProp='mainEntity'
								itemType='https://schema.org/Question'
								itemScope
							>
								<h3 itemProp='name'>{faqItem.question}</h3>
								<div
									itemProp='acceptedAnswer'
									itemType='https://schema.org/Answer'
									itemScope
								>
									<span itemProp='text'>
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

FaqRow.propTypes = {
	items: PropTypes.array,
	heading: PropTypes.string,
};

export default FaqRow;
