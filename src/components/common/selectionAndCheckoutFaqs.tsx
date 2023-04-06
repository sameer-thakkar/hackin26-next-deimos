
import React from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, TextBlock as Text } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import Accordion from 'Components/common/covid19Travel/accordion';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

// @ts-expect-error TS(2307): Cannot find module 'Constants/faqContent' or its c... Remove this comment to see the full error message
import getFaqsById from 'Constants/faqContent';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const H2 = styled.h2`
	color: ${colors.GREY['44']};
	margin: 6rem 0 1rem;
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		margin: 3rem 0 1.5rem;
		padding: 0 1.5rem;
	}
`;

const FaqWrapper = styled.div`
	border-top: ${props =>
		(props as any).noSeparator ? 'none' : `1px ${colors.GREY.E2} solid`};
	max-width: 120rem;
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
			color: ${colors.PURPS};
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

type Props = {
	id?: string;
	selectionPageData?: any;
	checkoutPageData?: any;
	noSeparator?: any;
};

const SelectionAndCheckoutFaqs = ({
	id,
	noSeparator,
	selectionPageData,
	checkoutPageData,
}: Props) => {
	const {
		query: { lang },
	} = useRouter();
	const isMobile = !PlatformUtils.isDesktop();
	const questions = getFaqsById(
		lang,
		strings,
		id,
		selectionPageData,
		checkoutPageData,
	);

	return (
		// @ts-expect-error TS(2769): No overload matches this call.
		<FaqWrapper id='booking-flow-faqs' noSeparator={noSeparator}>
			<div>
				<H2 className='faq-heading-text'>{strings.FAQ}</H2>
				{questions
					.filter((qa: any) => qa !== null)
					.map((qa: any, i: any) => (
						<Conditional if={qa?.question && qa?.answer} key={i}>
							<Accordion
								heading={qa.question}
								clickEvent={isOpen =>
									trackEvent({
										eventName: 'FAQClicked',
										QuestionID: qa.qid,
										Rank: i + 1,
										Action: !isOpen ? 'expand' : 'collapse',
									})
								}
							>
								<Text
									typeSetLabel={
										isMobile
											? TYPE_LABELS.PARAGRAPH_REGULAR
											: TYPE_LABELS.PARAGRAPH_MEDIUM
									}
									color={colors.GREY['44']}
								>
									{qa.answer}
								</Text>
							</Accordion>
						</Conditional>
					))}
			</div>
		</FaqWrapper>
	);
};

export default SelectionAndCheckoutFaqs;
