import React from 'react';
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

const AccordionWrapper = styled.div<{
	isOpen: boolean;
	isWholeAccordionClickable: boolean;
}>`
	padding-bottom: 2.8rem;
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
	isWholeAccordionClickable: boolean;
}>`
	display: grid;
	grid-template-columns: 1fr auto;
	grid-column-gap: 1rem;
	${({ isWholeAccordionClickable }) =>
		isWholeAccordionClickable && `cursor: pointer`};
	:focus {
		outline: none;
	}
`;

const IconWrapper = styled.div<{ isOpen: boolean }>`
	align-self: center;
	margin-left: auto;
	cursor: pointer;
	${({ isOpen }) => isOpen && 'transform: rotate(180deg);'}
	transition: transform 0.1s ease !important;
`;

const ContentBlock = styled.div<{ isOpen: boolean }>`
	display: ${({ isOpen }) => (isOpen ? 'block' : 'none')};
	:focus {
		outline: none;
	}
`;

type ClickableRegionTypes = 'icon' | 'whole';

interface IAccordionProps {
	header: React.ReactNode;
	children: React.ReactNode;
	customIcon?: React.ReactNode;
	clickEvent?: (isOpen: boolean) => void;
	isOpenOverride?: boolean;
	ignoredElementsForClickBubbling?: Array<string>;
	clickableRegion?: ClickableRegionTypes;
}

const Accordion = ({
	header,
	children,
	customIcon,
	isOpenOverride,
	clickEvent,
	ignoredElementsForClickBubbling = ['a', 'button', 'input', 'iframe'],
	clickableRegion = 'whole',
}: IAccordionProps): JSX.Element => {
	const [isOpen, setOpen] = React.useState(false || isOpenOverride);

	React.useEffect(() => {
		setOpen(isOpenOverride);
	}, [isOpenOverride]);

	const handleClick = e => {
		if (ignoredElementsForClickBubbling.includes(e.target.localName)) {
			return;
		}
		setOpen(c => !c);
		clickEvent?.(isOpen);
	};

	return (
		<AccordionWrapper
			isOpen={isOpen}
			onClick={clickableRegion === 'whole' ? handleClick : null}
			isWholeAccordionClickable={clickableRegion === 'whole'}
		>
			<HeaderWrapper
				role={clickableRegion === 'whole' ? 'button' : null}
				isWholeAccordionClickable={clickableRegion === 'whole'}
			>
				{header}

				<IconWrapper
					isOpen={isOpen}
					onClick={clickableRegion === 'icon' ? handleClick : null}
				>
					{customIcon ? customIcon : <CHEVRON />}
				</IconWrapper>
			</HeaderWrapper>

			<ContentBlock isOpen={isOpen}>{children}</ContentBlock>
		</AccordionWrapper>
	);
};

export default Accordion;
