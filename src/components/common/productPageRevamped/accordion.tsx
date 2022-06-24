import React, { ReactElement } from 'react';
import styled from 'styled-components';

const CHEVRON = () => (
	<svg
		width='16'
		height='11'
		viewBox='0 0 20 11'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<path d='M1 1L10.3333 9L19 1' stroke='#444' strokeWidth='2' />
	</svg>
);

const AccordionWrapper = styled.section<{
	isOpen: boolean;
	isWholeAccordionClickable: boolean;
	addHeaderPadding: boolean;
	isDisabled: boolean;
}>`
	${({ addHeaderPadding }) =>
		addHeaderPadding ? `padding-bottom: 2.8rem;` : ``}
	${({ isDisabled }) => (isDisabled ? `pointer-events:none;` : ``)}
	${({ isWholeAccordionClickable }) =>
		isWholeAccordionClickable && `cursor: pointer`};
	border-bottom: 1px solid #e2e2e2;
	display: grid;
	grid-template-rows: max-content max-content;
	grid-row-gap: ${({ isOpen }) => (isOpen ? '1.6rem' : 0)};

	transition: grid-row-gap 0.05s ease !important;
	:focus {
		outline: none;
	}
`;

const HeaderWrapper = styled.div<{
	isAmp: boolean;
	isDisabled: boolean;
	isBroadway: boolean;
}>`
	display: grid;
	grid-template-columns: 1fr auto;
	grid-column-gap: 1rem;
	cursor: pointer;
	${({ isBroadway }) => (isBroadway ? 'padding:0 2.4rem;' : '')}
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

const IconWrapper = styled.div<{ isOpen: boolean; isAmp: boolean }>`
	display: inline-block;
	align-self: center;
	margin-left: auto;
	cursor: pointer;
	${({ isOpen }) => isOpen && 'transform: rotate(180deg);'}
	transition: transform 0.1s ease !important;

	${({ isAmp }) =>
		isAmp &&
		`margin-bottom: 1rem; transform: none;
	`}
`;

const ContentBlock = styled.div<{ isOpen: boolean }>`
	display: ${({ isOpen }) => (isOpen ? 'block' : 'none')};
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
	clickEvent?: ({ accordionState: boolean }) => void;
	isAccordionPanelOpen?: boolean;
	ignoredElementsForClickBubbling?: Array<string>;
	clickableRegion?: ClickableRegionTypes;
	isAmp?: boolean;
	classNameForAmpAccordionSection?: string;
	addHeaderPadding?: boolean;
	isDisabled?: boolean;
	isBroadway?: boolean;
	openHandler?: IOpenHandler;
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
	openHandler,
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
			clickEvent?.({ accordionState: isOpen });
			if (openHandler)
				openHandler.handleSelection(openHandler.currentStep, !isOpen);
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
		>
			<HeaderWrapper
				role='button'
				onClick={clickableRegion === 'header' ? handleClick : null}
				as={isAmp ? 'header' : 'div'}
				isAmp={isAmp}
				isDisabled={isDisabled}
				isBroadway={isBroadway}
			>
				{header}

				<IconWrapper isOpen={isOpen} isAmp={isAmp}>
					{customIcon ? customIcon : <CHEVRON />}
				</IconWrapper>
			</HeaderWrapper>

			<ContentBlock isOpen={isOpen}>{children}</ContentBlock>
		</AmpWrapperHOC>
	);
};

export default Accordion;
