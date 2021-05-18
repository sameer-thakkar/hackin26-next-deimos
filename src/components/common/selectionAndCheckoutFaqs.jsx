/* Node Dependencies */
import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { TextBlock } from '@headout/aer';
import withCookies from 'HOC/withCookies';

/* Components/Containers */
import Accordion from 'Components/common/covid19Travel/accordion';

/* Utilities */
import { getProduct } from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

/* Constants */
import getFaqsById from 'Constants/faqContent';
import { strings } from 'Constants/strings';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

/* Typography */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const H2 = styled.h2`
	font-family: ${fonts.GRAPHIK};
	color: ${colors.GREY['44']};
	font-weight: 500;
	font-size: 2.8em;
	line-height: 1.2em;
	margin: 4em 0 1em;
	letter-spacing: -0.0025em;
	@media (max-width: 768px) {
		font-size: 2.4em;
		margin: 1.5em 0;
		padding: 0 1.5rem;
	}
`;

const FaqWrapper = styled.div`
	border-top: 1px ${colors.GREY} solid;
	max-width: 120em;
	margin: 0 auto 5em;

	div {
		max-width: 100em;
	}
	div[role='button'] {
		margin: 1em 0;
		div {
			font-size: 1.8em;
			font-weight: 500;
			letter-spacing: 0.0055em;
			user-select: text;
		}
		@media (max-width: 768px) {
			margin: 0;
			div {
				font-size: 1.6em;
			}
		}
	}
	p {
		user-select: text;
		button,
		a {
			font-size: inherit;
			color: ${colors.PINK};
		}
		br {
			height: 10em;
		}
	}
	@media (max-width: 768px) {
		padding: 0 1em 15vh;
		margin-bottom: 0;
	}
`;

const SelectionAndCheckoutFaqs = ({
	id,
	selectionPageData,
	checkoutPageData,
	cookies,
}) => {
	const product = useSelector(state => getProduct(state, id));
	const renderFAQs = React.useRef();
	const {
		query: { lang },
	} = useRouter();

	React.useEffect(() => {
		renderFAQs.current =
			getABTestingVariant(EXPERIMENT_NAMES.BOOKING_FLOW_FAQ, cookies) ===
				'SHOW' || cookies.get('toggleFAQ') === 'true';
	}, [cookies]);

	if (!renderFAQs.current) {
		return null;
	}

	// Don't render FAQs on a Combo page
	if (product.get('allTags').indexOf('COMBO') !== -1) {
		return null;
	}

	const questions = getFaqsById(
		lang,
		strings,
		id,
		selectionPageData,
		checkoutPageData,
	);

	return (
		<FaqWrapper id='booking-flow-faqs'>
			<div>
				<H2 className='faq-heading-text'>
					{strings.PURCHASE_AND_GIFT_CREDITS.FAQ}
				</H2>
				{questions
					.filter(qa => qa !== null)
					.map((qa, i) => (
						<Accordion
							heading={qa.question}
							key={`acc-${i}`}
							clickEvent={isOpen =>
								trackEvent({
									eventName: 'FAQClicked',
									QuestionID: qa.qid,
									Rank: i + 1,
									Action: !isOpen ? 'expand' : 'collapse',
								})
							}
						>
							<TextBlock
								size='2'
								tailwind='text-lg leading-10'
								key={`ans-${i}}`}
							>
								{qa.answer}
							</TextBlock>
						</Accordion>
					))}
			</div>
		</FaqWrapper>
	);
};

SelectionAndCheckoutFaqs.propTypes = {
	id: PropTypes.string.isRequired,
	selectionPageData: PropTypes.object,
	checkoutPageData: PropTypes.object,
};

export default withCookies(SelectionAndCheckoutFaqs);
