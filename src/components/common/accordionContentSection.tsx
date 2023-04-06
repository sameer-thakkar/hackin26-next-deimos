import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import DangerousHTML from 'Components/common/dangerousHTML';
import Accordion from 'Components/common/slices/accordion';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Container = styled.div`
	margin-top: 4.4rem;

	details {
		border-top: none;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
		padding-bottom: 2.8rem;

		summary {
			padding-top: 0;
		}

		&[open] {
			.heading {
				margin-bottom: 1.6rem;
			}
		}
	}
`;

const SectionHeading = styled.h2`
	display: inline-block;
	color: ${colors.GREY['44']};
	font-family: ${fonts.HALYARD.DISPLAY};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	letter-spacing: 0.8px;
	font-size: 2.4rem;
	${props =>
		// language specific capitalisation
		(props as any).isENorDE
			? 'text-transform: capitalize;'
			: '&::first-letter { text-transform: uppercase;} '};

	@media (max-width: 768px) {
		font-size: 2.1rem;
	}
`;

const HtmlContentWrapper = styled.div`
	.content-html {
		margin-top: 0.8rem;
		width: 90%;
		color: ${colors.GREY['44']};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};

		h3,
		h2 {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			color: ${colors.GREY['44']};
			font-size: 1.8rem;
			font-weight: 500;
			margin-bottom: 1.6rem;
			margin-top: 2.4rem;

			:first-child {
				margin-top: 1.6rem;
			}
		}

		p,
		li,
		a {
			font-size: 1.7rem;
		}

		li {
			line-height: 3.2rem;
			margin-bottom: 0.8rem;

			strong {
				display: inline;
			}
		}

		ul {
			list-style: unset;
			padding: 0 2rem;

			:not(:last-child) {
				margin-bottom: 1.6rem;
			}
		}

		p {
			line-height: 2.8rem;
			margin-bottom: 1rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.8rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			display: block;
			margin-top: 2.4rem;
			margin-bottom: 1rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 88rem;
			align-self: stretch;
		}
		iframe {
			max-width: 100%;
		}
	}

	@media (max-width: 768px) {
		.content-html {
			width: 100%;

			ul {
				padding: 0 1.8rem;
			}

			p,
			li,
			a {
				font-size: 1.5rem;
				line-height: 2.2rem;
			}

			li {
				line-height: 2.4rem;
			}

			p {
				margin-bottom: 1.2rem;
			}

			h3,
			h2,
			strong {
				font-size: 1.5rem;
				margin-bottom: 0.8rem;
				font-weight: 500;
			}

			div {
				flex-wrap: wrap;
				border-right: none !important;
				max-width: calc(100vw - 4.8rem);
			}
		}
	}
`;

const HtmlContent = ({
	// @ts-expect-error TS(7031): Binding element 'disableTranslate' implicitly has ... Remove this comment to see the full error message
	disableTranslate,
	// @ts-expect-error TS(7031): Binding element 'htmlContent' implicitly has an 'a... Remove this comment to see the full error message
	htmlContent,
	removeFirstHeading = true,
}) => {
	const contentWrapperRef = useRef(null);
	const className = disableTranslate ? 'notranslate' : 'translate';
	const whiteSpaceStrippedContent = htmlContent.replace(/[\s]+/g, ' ');
	const finalHtml = removeFirstHeading
		? whiteSpaceStrippedContent.replace(/<h[1-6]>([^<]*)<\/h[1-6]>/, '')
		: whiteSpaceStrippedContent;

	useEffect(() => {
		if (!contentWrapperRef?.current) return;
		(contentWrapperRef.current as any)
			.querySelectorAll('.content-html a')
			.forEach((el: any) => el.setAttribute('target', '_blank'));
	}, []);

	return (
		<HtmlContentWrapper ref={contentWrapperRef}>
			<DangerousHTML
				html={finalHtml}
				className={`content-html ${className}`}
			/>
		</HtmlContentWrapper>
	);
};

type AccordionContentSectionProps = {
	heading?: string;
	htmlContent?: string;
	disableTranslate?: boolean;
	isAccordionPanelOpen?: boolean;
	children?: any;
	trackSectionViews?: any;
};

const AccordionContentSection = ({
	disableTranslate,
	htmlContent,
	children,
	heading,
	isAccordionPanelOpen,
	trackSectionViews,
}: AccordionContentSectionProps) => {
	const accordianRef = useRef();
	const {
		query: { lang = 'en' },
	} = useRouter();

	const extractedHeading = heading
		? heading
		: // @ts-expect-error TS(2532): Object is possibly 'undefined'.
		  htmlContent.match(/<h[1-6]>([^>]*)</)?.[1] || null;

	const getAccordionIndex = ({ target }: any) => {
		if (!target) return null;
		const allAccordions = document.querySelectorAll('.accordion-content');

		return Array.from(allAccordions).findIndex(node =>
			target.isSameNode(node),
		);
	};

	// @ts-expect-error TS(7031): Binding element 'action' implicitly has an 'any' t... Remove this comment to see the full error message
	const trackSectionInteraction = ({ accordionState: action }) => {
		trackEvent({
			eventName: 'Experience Page Section Clicked',
			[ANALYTICS_PROPERTIES.SECTION]: extractedHeading,
			[ANALYTICS_PROPERTIES.ACTION]: !action ? 'Open' : 'Close',
			[ANALYTICS_PROPERTIES.RANKING]:
				// @ts-expect-error TS(2531): Object is possibly 'null'.
				getAccordionIndex({ target: accordianRef?.current }) + 1,
		});
	};

	useEffect(() => {
		let hasFiredOnce = false;
		const observer = new IntersectionObserver(
			// @ts-expect-error TS(7031): Binding element 'entry' implicitly has an 'any' ty... Remove this comment to see the full error message
			debounce(([entry]) => {
				const index = getAccordionIndex({ target: entry.target });
				if (entry.isIntersecting && !hasFiredOnce) {
					hasFiredOnce = true;
					trackSectionViews?.(
						extractedHeading,
						isAccordionPanelOpen ?? false,
						// @ts-expect-error TS(2531): Object is possibly 'null'.
						index + 1,
					);
				}
			}, 300),
		);
		// @ts-expect-error TS(2345): Argument of type 'undefined' is not assignable to ... Remove this comment to see the full error message
		observer.observe(accordianRef.current);

		return () => observer.disconnect();
	}, []);

	return (
		// @ts-expect-error TS(2769): No overload matches this call.
		<Container ref={accordianRef} className={'accordion-content'}>
			<Accordion
				heading={
					// @ts-expect-error TS(2769): No overload matches this call.
					<SectionHeading isENorDE={lang === 'en' || lang === 'de'}>
						<DangerousHTML
							html={extractedHeading?.toLowerCase()}
							className={`content-html no-translate`}
						/>
					</SectionHeading>
				}
				isAccordionPanelOpen={isAccordionPanelOpen}
				clickableRegion='header'
				// @ts-expect-error TS(2322): Type '({ accordionState: action }: { accordionStat... Remove this comment to see the full error message
				trackClickEvent={trackSectionInteraction}
				content={
					htmlContent ? (
						<HtmlContent
							disableTranslate={disableTranslate}
							htmlContent={htmlContent}
							removeFirstHeading={!heading}
						/>
					) : (
						children
					)
				}
				renderAsChildren
			/>
		</Container>
	);
};

export default AccordionContentSection;
