import React, { ReactNode, useEffect, useState } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ChevronDown } from 'Assets/svg/tourListPage';

import { trackEvent } from 'Utils/analytics';
import { isElementInViewport } from 'Utils/gen';
import { autoScrollToView } from 'Utils/scrollUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const AccordionContainer = styled.div`
	margin: auto;
	overflow: hidden;
	cursor: pointer;
	position: relative;
	width: 100%;
	border-top: 0.1rem solid ${colors.GREY.F0};
	ul {
		li {
			display: flex;
			align-items: start;
			gap: 0.4rem;
			margin-bottom: 0.8rem;
			padding-left: 1.2rem;
			position: relative;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)}
			&::after {
				content: '';
				position: absolute;
				height: 0.4rem;
				width: 0.4rem;
				left: 0;
				top: 1px;
				background: ${colors.GREY.G3};
				margin: 0 auto;
				border-radius: 50%;
				margin-top: 0.8rem;
			}
		}
	}
`;

const AccordionTitle = styled.div<{ isOpen: boolean }>`
	background: #fbfbfb;
	width: 100%;
	padding: 1.2rem;
	bottom: 100%;
	z-index: 100;
	position: relative;
	display: flex;
	align-items: center;
	gap: 0.6rem;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	transition: margin-top 300ms cubic-bezier(0, 0, 0.3, 1);
	// margin-top: ${({ isOpen }) => (isOpen ? '-1rem' : '0')};
	.chevron {
		margin-top: 0.3rem;
		transform: rotate(${({ isOpen }) => (isOpen ? '180deg' : '0')});
		will-change: transform;
	}
`;

const AccordionContent = styled.div<{ isOpen: boolean }>`
	background: #f8f8f880;
	max-height: ${({ isOpen }) => (isOpen ? '40rem' : '0')};
	transition: max-height 300ms cubic-bezier(0.7, 0, 0.3, 1);
	overflow: hidden;

	li:last-child {
		margin-bottom: 0 !important;
	}

	div {
		padding: 1.2rem 1.2rem 0 1.2rem;
	}
`;

interface SecondaryInclusionsProps {
	children: ReactNode;
	element: HTMLDivElement;
	variantName: string;
	setMoreDetailsExpanded: (state: boolean) => void;
}

export function SecondaryInclusions({
	children,
	element,
	variantName,
	setMoreDetailsExpanded,
}: SecondaryInclusionsProps): JSX.Element {
	const [isOpen, setIsOpen] = useState<boolean>(false);
	let timeoutClearer: () => void;

	const toggleAccordion = (): void => {
		trackEvent({
			eventName: 'Variant CTA Clicked',
			'Variant Name': variantName,
			label: !isOpen ? 'view inclusions' : 'collapse',
			Action: isOpen ? 'Collapse' : 'Expand',
		});

		setIsOpen(!isOpen);
		setMoreDetailsExpanded(!isOpen);

		if (!isOpen) {
			timeoutClearer = autoScrollToView(
				element,
				element && !isElementInViewport(element, 100),
				400,
			);
		}
	};

	useEffect(() => {
		return () => timeoutClearer?.();
	}, []);

	return (
		<AccordionContainer onClick={toggleAccordion}>
			<AccordionContent isOpen={isOpen}>
				<div>{children}</div>
			</AccordionContent>
			<AccordionTitle isOpen={isOpen}>
				{!isOpen
					? strings.NEW_SELECT_PAGE.READ_MORE
					: strings.NEW_SELECT_PAGE.READ_LESS}
				<div className='chevron'>
					<ChevronDown height={'12px'} width={'12px'} />
				</div>
			</AccordionTitle>
		</AccordionContainer>
	);
}
