import React, { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Accordion, Box } from '@headout/eevee';

import { debounce } from 'Utils/gen';
import { extractInnerTextFromHTMLString } from 'Utils/stringUtils';

import colors from 'Static/typography/colors';

import { HtmlContent } from './htmlContent';

const Container = styled.div<{
	$size: string;
}>`
	margin-top: ${props => (props.$size === 'md' ? '0' : '1.5rem')};

	&.accordion-content > ul {
		border-top: none;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
		padding-bottom: 1.75rem;

		li {
			padding-top: 0;

			${props => (props.$size === 'md' ? 'margin-top: 0;' : '')}

			button:focus-visible {
				outline: 0.125rem solid ${colors.BRAND_COLORS.PURPS};
				outline-offset: 0.125rem;
				border-radius: 0.25rem;
			}
		}

		> li > button[aria-expanded='false'] {
			padding-bottom: 0;
			transition: padding-bottom 0.3s cubic-bezier(0.6, 0, 0.4, 1);
		}
	}
`;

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
	containerClass?: string;
	containerDataQAMarker?: string;
	overflow?: 'hidden' | 'visible';
	onRegisterExpand?: (heading: string, expandFn: () => void) => void;
	onDeregisterExpand?: (heading: string) => void;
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
	containerClass,
	containerDataQAMarker,
	onRegisterExpand,
	onDeregisterExpand,
}: AccordionContentSectionProps) => {
	const accordionRef = useRef<HTMLUListElement>(null);
	const [isOpen, setIsOpen] = useState(isAccordionPanelOpen);
	const onRegisterExpandRef = useRef(onRegisterExpand);
	const onDeregisterExpandRef = useRef(onDeregisterExpand);
	onRegisterExpandRef.current = onRegisterExpand;
	onDeregisterExpandRef.current = onDeregisterExpand;

	const extractedHeading = heading
		? heading
		: htmlContent?.match(/<h[1-6]>([^>]*)</)?.[1] || null;

	const resolvedTitle = extractInnerTextFromHTMLString(
		extractedHeading ?? '',
	);

	useEffect(() => {
		if (resolvedTitle) {
			onRegisterExpandRef.current?.(resolvedTitle, () => setIsOpen(true));
		}
		return () => {
			if (resolvedTitle) {
				onDeregisterExpandRef.current?.(resolvedTitle);
			}
		};
	}, [resolvedTitle]);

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
		observer.observe(accordionRef.current);

		return () => observer.disconnect();
	}, []);

	const trackAccordionClickOnChange = useCallback(
		(collapsed: boolean) => {
			setIsOpen(!collapsed);
			if (!accordionRef.current) return;
			trackSectionClick?.({
				accordionState: collapsed,
				target: accordionRef.current,
				extractedHeading: sectionLabel ?? extractedHeading,
			});
		},
		[extractedHeading, sectionLabel, trackSectionClick],
	);

	return (
		<Container
			$size={size as string}
			className={classNames('accordion-content', containerClass)}
			data-qa-marker={containerDataQAMarker}
		>
			<Accordion.Root ref={accordionRef}>
				<Accordion.Item
					size='medium'
					flushAlignment
					title={resolvedTitle}
					useSchema={false}
					collapsed={!isOpen}
					onClick={trackAccordionClickOnChange}
				>
					<Box className='content-body'>
						{htmlContent ? (
							<HtmlContent
								disableTranslate={disableTranslate}
								htmlContent={htmlContent}
								removeFirstHeading={!heading}
							/>
						) : (
							children
						)}
					</Box>
				</Accordion.Item>
			</Accordion.Root>
		</Container>
	);
};

export default AccordionContentSection;
