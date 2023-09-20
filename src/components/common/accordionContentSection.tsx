import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import DangerousHTML from 'Components/common/dangerousHTML';
import Accordion from 'Components/common/slices/accordion';

import { debounce } from 'Utils/gen';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

type SectionHeadingProps = {
	$size: string;
	$isENorDE: boolean;
};

const Container = styled.div<{
	$size: string;
}>`
	margin-top: ${props => (props.$size === 'md' ? '0' : '2.4rem')};
	details {
		border-top: none;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
		padding-bottom: 2.8rem;

		summary {
			padding-top: 0;
			${props => (props.$size === 'md' ? 'margin-top: 0;' : '')}

			&:focus-visible {
				outline: 0.2rem solid ${colors.BRAND_COLORS.PURPS};
				outline-offset: 0.2rem;
				border-radius: 0.4rem;
			}
		}

		&[open] {
			.heading {
				margin-bottom: 1.6rem;
			}
		}
	}
`;

const SectionHeading = styled.h2<SectionHeadingProps>`
	display: inline-block;
	color: ${colors.GREY['44']};
	font-family: ${fonts.HALYARD.DISPLAY};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	letter-spacing: 0.8px;
	font-size: 2.4rem;

	${props =>
		// language specific capitalisation
		props.$size === 'md' && getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}

	${props =>
		// language specific capitalisation
		props.$isENorDE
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

		h4,
		h3,
		h2 {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			color: ${colors.GREY['44']};
			font-size: 1.8rem;
			font-weight: 500;
			margin-bottom: 1.6rem;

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
			color: ${colors.CANDY_1};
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

			h4,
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
	sectionLabel?: string;
	htmlContent?: string;
	disableTranslate?: boolean;
	isAccordionPanelOpen?: boolean;
	children?: any;
	trackSectionViews?: (...args: any[]) => any;
	trackSectionClick?: (...args: any[]) => any;
	size?: string;
};

const AccordionContentSection = ({
	disableTranslate,
	htmlContent,
	children,
	heading,
	sectionLabel,
	isAccordionPanelOpen,
	trackSectionViews,
	trackSectionClick,
	size,
}: AccordionContentSectionProps) => {
	const accordianRef = useRef();
	const {
		query: { lang = 'en' },
	} = useRouter();

	const extractedHeading = heading
		? heading
		: // @ts-expect-error TS(2532): Object is possibly 'undefined'.
		  htmlContent.match(/<h[1-6]>([^>]*)</)?.[1] || null;
	const trackClickEvent = ({
		accordionState,
		target,
	}: {
		accordionState: boolean;
		target: EventTarget;
	}) => {
		trackSectionClick?.({
			accordionState,
			target,
			extractedHeading: sectionLabel ?? extractedHeading,
		});
	};

	useEffect(() => {
		let hasFiredOnce = false;
		const observer = new IntersectionObserver(
			// @ts-expect-error TS(7031): Binding element 'entry' implicitly has an 'any' ty... Remove this comment to see the full error message
			debounce(([entry]) => {
				if (entry.isIntersecting && !hasFiredOnce) {
					hasFiredOnce = true;
					trackSectionViews?.(
						sectionLabel ?? extractedHeading,
						isAccordionPanelOpen ?? false,
						entry.target,
					);
				}
			}, 300),
		);
		// @ts-expect-error TS(2345): Argument of type 'undefined' is not assignable to ... Remove this comment to see the full error message
		observer.observe(accordianRef.current);

		return () => observer.disconnect();
	}, []);

	return (
		<Container
			// @ts-expect-error TS(2769): No overload matches this call.
			ref={accordianRef}
			$size={size as string}
			className={'accordion-content'}
		>
			<Accordion
				heading={
					<SectionHeading
						// @ts-expect-error TS(2769): No overload matches this call.
						$size={size}
						$isENorDE={lang === 'en' || lang === 'de'}
					>
						<DangerousHTML
							html={extractedHeading?.toLowerCase()}
							className={`content-html no-translate`}
						/>
					</SectionHeading>
				}
				isAccordionPanelOpen={isAccordionPanelOpen}
				trackClickEvent={trackClickEvent}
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
