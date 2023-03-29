import PropTypes from 'prop-types';
import styled from 'styled-components';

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

FaqRow.propTypes = {
	items: PropTypes.array,
	heading: PropTypes.string,
};

export default FaqRow;
