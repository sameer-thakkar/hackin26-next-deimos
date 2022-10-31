import React, { ReactElement } from 'react';
import styled from 'styled-components';
import { Chevron } from 'Assets/svg/productPage';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import Conditional from 'Components/common/conditional';
import colors from 'Static/typography/colors';

const AccordionWrapper = styled.section<{
	isOpen: boolean;
	isWholeAccordionClickable: boolean;
	addHeaderPadding: boolean;
	isDisabled: boolean;
	isBroadway: boolean;
	isDesktop: boolean;
}>`
	${({ addHeaderPadding }) =>
		addHeaderPadding ? `padding-bottom: 2.8rem;` : ``}
	${({ isDisabled }) => (isDisabled ? `pointer-events:none;` : ``)}
	${({ isWholeAccordionClickable }) =>
		isWholeAccordionClickable && `cursor: pointer`};
	${({ isBroadway, isDesktop }) =>
		isBroadway &&
		isDesktop &&
		`border-bottom: 1px solid ${colors.GREY.E2};`}
	${({ isBroadway, isDesktop }) => {
		let style = '';
		if (isBroadway && !isDesktop) {
			style += `position:relative;&:after{content:"";position:absolute;bottom:0;width:calc(100% - 48px);background-color:#e2e2e2;height:1px;left:24px;}`;
		}
		return style;
	}}
	display: grid;
	grid-template-rows: max-content max-content;
	grid-row-gap: ${({ isOpen, isBroadway }) => {
		if (isBroadway) {
			return 0;
		} else {
			return isOpen ? '1.6rem' : 0;
		}
	}};

	transition: grid-row-gap 0.05s ease !important;
	:focus {
		outline: none;
	}
`;

const HeaderWrapper = styled.div<{
	isAmp: boolean;
	isDisabled: boolean;
	isBroadway: boolean;
	isDesktop: boolean;
	isOpen: boolean;
}>`
	display: grid;
	grid-template-columns: 1fr auto;
	grid-column-gap: 1rem;
	cursor: pointer;
	${({ isBroadway, isDesktop }) => {
		let style = '';
		style += isBroadway && !isDesktop ? 'padding:0 2.4rem;' : '';
		return style;
	}}
	${({ isDisabled }) =>
		isDisabled ? `svg{path{stroke:#9F9F9F;}}h2{color:#9F9F9F}` : ``}
	:focus {
		outline: none;
	}
	${({ isAmp }) =>
		isAmp &&
		`background-color: white; 
		border: none; 
		padding-right: 0; 
		`}
`;

const IconWrapper = styled.div<{
	isOpen: boolean;
	isAmp: boolean;
	isBroadway: boolean;
	isDesktop: boolean;
	isFirst: boolean;
}>`
	display: inline-block;
	align-self: center;
	margin-left: auto;
	cursor: pointer;
	${({ isOpen }) => isOpen && 'transform: rotate(180deg);'}
	${({ isBroadway, isFirst }) => {
		let style = '';
		if (isBroadway) {
			style += `margin-top:6px;${isFirst && 'align-self:start;'}`;
		}
		return style;
	}}
	transition: transform 0.1s ease !important;

	${({ isAmp }) =>
		isAmp &&
		`margin-bottom: 1rem; transform: none;
	`}
`;

const ContentBlock = styled.div<{
	isOpen: boolean;
	isBroadway: boolean;
	isDesktop: boolean;
	isFirst: boolean;
	isLast: boolean;
}>`
	display: ${({ isOpen }) => (isOpen ? 'block' : 'none')};
	${({ isBroadway, isDesktop, isFirst, isLast }) =>
		isBroadway &&
		getRemValuesForStyling(
			{
				'padding-left': isDesktop ? 32 : isFirst ? 0 : isLast ? 24 : 52,
				'padding-right': isDesktop
					? isLast
						? 52
						: 0
					: isFirst
					? 0
					: 24,
				'padding-bottom': 24,
			},
			isDesktop,
		)}
	:focus {
		outline: none;
	}
`;

type ClickableRegionTypes = 'header' | 'whole';

const AmpWrapperHOC = ({
	isAmp,
	children,
	isOpen,
	onClick,
	isWholeAccordionClickable,
	classNameForAmpAccordionSection,
	addHeaderPadding,
	isDisabled,
	isDesktop,
	isBroadway,
}) =>
	isAmp ? (
		<section
			className={classNameForAmpAccordionSection}
			// @ts-ignore
			expanded={isOpen ? '' : undefined}
		>
			{children}
		</section>
	) : (
		<AccordionWrapper
			isOpen={isOpen}
			isWholeAccordionClickable={isWholeAccordionClickable}
			onClick={isDisabled ? () => {} : onClick}
			addHeaderPadding={addHeaderPadding}
			isDisabled={isDisabled}
			isDesktop={isDesktop}
			isBroadway={isBroadway}
		>
			{children}
		</AccordionWrapper>
	);

interface IOpenHandler {
	handleSelection: Function;
	currentStep: string;
}
interface IAccordionProps {
	header: React.ReactNode;
	children: React.ReactNode;
	customIcon?: React.ReactNode;
	clickEvent?: (x: { accordionState: boolean }) => void;
	isAccordionPanelOpen?: boolean;
	ignoredElementsForClickBubbling?: Array<string>;
	clickableRegion?: ClickableRegionTypes;
	isAmp?: boolean;
	classNameForAmpAccordionSection?: string;
	addHeaderPadding?: boolean;
	isDisabled?: boolean;
	isBroadway?: boolean;
	isDesktop?: boolean;
	openHandler?: IOpenHandler;
	isFirst?: boolean;
	isLast?: boolean;
}

const Accordion = ({
	header,
	children,
	customIcon,
	isAccordionPanelOpen,
	clickEvent,
	ignoredElementsForClickBubbling = ['a', 'button', 'input', 'iframe'],
	clickableRegion = 'whole',
	isAmp = false,
	classNameForAmpAccordionSection = 'amp-accordion-custom',
	addHeaderPadding = true,
	isDisabled = false,
	isBroadway = false,
	isDesktop = true,
	openHandler,
	isFirst = false,
	isLast = false,
}: IAccordionProps): ReactElement => {
	const [isOpen, setOpen] = React.useState(false || isAccordionPanelOpen);

	React.useEffect(() => {
		setOpen(isAccordionPanelOpen);
	}, [isAccordionPanelOpen]);

	const handleClick = e => {
		if (!isDisabled) {
			if (ignoredElementsForClickBubbling.includes(e.target.localName)) {
				return;
			}
			setOpen(c => !c);
			if (openHandler) {
				openHandler.handleSelection(openHandler.currentStep, !isOpen);
			}
			clickEvent?.({ accordionState: isOpen });
		}
	};
	return (
		<AmpWrapperHOC
			isOpen={isOpen}
			isAmp={isAmp}
			onClick={clickableRegion === 'whole' ? handleClick : null}
			isWholeAccordionClickable={clickableRegion === 'whole'}
			classNameForAmpAccordionSection={classNameForAmpAccordionSection}
			addHeaderPadding={addHeaderPadding}
			isDisabled={isDisabled}
			isBroadway={isBroadway}
			isDesktop={isDesktop}
		>
			<HeaderWrapper
				role='button'
				onClick={clickableRegion === 'header' ? handleClick : null}
				as={isAmp ? 'header' : 'div'}
				isAmp={isAmp}
				isDisabled={isDisabled}
				isBroadway={isBroadway}
				isDesktop={isDesktop}
				isOpen={isOpen}
			>
				{header}
				<Conditional if={(isBroadway && !isDisabled) || !isBroadway}>
					<IconWrapper
						isOpen={isOpen}
						isAmp={isAmp}
						isBroadway={isBroadway}
						isDesktop={isDesktop}
						isFirst={isFirst}
					>
						{customIcon ? customIcon : <Chevron />}
					</IconWrapper>
				</Conditional>
			</HeaderWrapper>

			<ContentBlock
				isOpen={isOpen}
				isBroadway={isBroadway}
				isDesktop={isDesktop}
				isLast={isLast}
				isFirst={isFirst}
			>
				{children}
			</ContentBlock>
		</AmpWrapperHOC>
	);
};

export default Accordion;
