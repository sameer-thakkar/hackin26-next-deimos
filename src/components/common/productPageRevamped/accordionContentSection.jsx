import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import DangerousHTML from '../dangerousHTML';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import Accordion from './accordion';
import { useAmp } from 'next/amp';
import { useRouter } from 'next/router';
import { trackEvent } from 'Utils/analytics';
import useOnScreen from 'Hooks/useOnScreen';
import { debounce } from 'Utils/gen';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

const Container = styled.div`
	margin-top: 4.4rem;
	/* styling for amp 'section' child */
	.amp-accordion-custom {
		border-bottom: 1px solid #e2e2e2;
		padding-bottom: 2.4rem;

		&[expanded] header div svg {
			transform: rotate(180deg);
		}

		header {
			h2:first-child {
				width: 95%;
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
		props.isENorDE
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
	}

	@media (max-width: 768px) {
		.content-html {
			width: 100%;
			ul {
				padding: 0 1.6rem;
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
	disableTranslate,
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
		contentWrapperRef.current
			.querySelectorAll('.content-html a')
			.forEach(el => el.setAttribute('target', '_blank'));
	}, [contentWrapperRef.current]);
	return (
		<HtmlContentWrapper ref={contentWrapperRef}>
			<DangerousHTML
				html={finalHtml}
				className={`content-html ${className}`}
			/>
		</HtmlContentWrapper>
	);
};

const AmpAccordionWrapper = ({ isAmp, children }) =>
	isAmp ? (
		<amp-accordion animate=''>{children}</amp-accordion>
	) : (
		<>{children}</>
	);

const AccordionContentSection = ({
	disableTranslate,
	htmlContent,
	children,
	heading,
	isAccordionPanelOpen,
	trackSectionViews,
}) => {
	const extractedHeading = heading
		? heading
		: htmlContent.match(/<h[1-6]>([^>]*)</)?.[1] || null;
	const isAmp = useAmp();
	const {
		query: { lang = 'en' },
	} = useRouter();
	const getAccordionIndex = ({ target }) => {
		if (!target) return null;
		const allAccordions = document.querySelectorAll('.accordion-content');

		return Array.from(allAccordions).findIndex(node =>
			target.isSameNode(node),
		);
	};
	const trackSectionInteraction = ({ accordionState: action, event }) => {
		trackEvent({
			eventName: 'Experience Page Section Clicked',
			[ANALYTICS_PROPERTIES.SECTION]: extractedHeading,
			[ANALYTICS_PROPERTIES.ACTION]: !action ? 'Open' : 'Close',
			[ANALYTICS_PROPERTIES.RANKING]:
				getAccordionIndex({ target: accordianRef?.current }) + 1,
		});
	};

	const accordianRef = useRef();

	useEffect(() => {
		let hasFiredOnce = false;
		const observer = new IntersectionObserver(
			debounce(([entry]) => {
				const index = getAccordionIndex({ target: entry.target });
				if (entry.isIntersecting && !hasFiredOnce) {
					hasFiredOnce = true;
					trackSectionViews?.(
						extractedHeading,
						isAccordionPanelOpen ?? false,
						index + 1,
					);
				}
			}, 300),
		);
		observer.observe(accordianRef.current);

		return () => observer.disconnect();
	}, []);

	return (
		<Container ref={accordianRef} className={'accordion-content'}>
			<AmpAccordionWrapper isAmp={isAmp}>
				<Accordion
					header={
						<SectionHeading
							isENorDE={lang === 'en' || lang === 'de'}
						>
							{extractedHeading?.toLowerCase()}
						</SectionHeading>
					}
					isAccordionPanelOpen={isAccordionPanelOpen}
					clickableRegion='header'
					isAmp={isAmp}
					clickEvent={trackSectionInteraction}
				>
					{htmlContent ? (
						<HtmlContent
							disableTranslate={disableTranslate}
							htmlContent={htmlContent}
							removeFirstHeading={!heading}
						/>
					) : (
						children
					)}
				</Accordion>
			</AmpAccordionWrapper>
		</Container>
	);
};

AccordionContentSection.propTypes = {
	heading: PropTypes.string,
	htmlContent: PropTypes.string,
	disableTranslate: PropTypes.bool,
	isAccordionPanelOpen: PropTypes.bool,
};

export default AccordionContentSection;
