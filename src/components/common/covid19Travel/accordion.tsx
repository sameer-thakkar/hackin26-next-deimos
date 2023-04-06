import React from 'react';
import animateHeight from 'react-animate-height';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { Chevron } from 'Assets/commonSvgs';

import TYPE_LABELS from 'Static/typography/labels';

/**
 * TODO: Move this component to Aer
 */

const StyledAccordion = styled.div<{ isOpen: boolean }>`
	cursor: pointer;
	padding: 16px 0;
	margin-right: 24px;
	border-bottom: 1px solid #e2e2e2;
	display: grid;
	grid-template-rows: max-content max-content;
	grid-row-gap: ${({ isOpen }) => (isOpen ? '16px' : '')};

	:focus {
		outline: none;
	}

	@media (max-width: 768px) {
		margin-right: 0;
		padding: 16px;
	}
`;

const Title = styled.div`
	display: grid;
	grid-template-columns: 1fr auto;
	grid-column-gap: 10px;
	cursor: pointer;

	div {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		}
	}

	:focus {
		outline: none;
	}
`;

const ContentBlock = styled.div<{ isOpen: boolean }>`
	:focus {
		outline: none;
	}
`;

const Accordion: React.FC<{
	heading: string;
	isAccordionPanelOpen?: boolean;
	clickEvent?: (isOpen?: boolean) => void | undefined;
}> = ({ heading, children, isAccordionPanelOpen = false, clickEvent }) => {
	const [isOpen, setOpen] = React.useState(false || isAccordionPanelOpen);
	const AnimateHeight: any = animateHeight;

	React.useEffect(() => {
		setOpen(isAccordionPanelOpen);
	}, [isAccordionPanelOpen]);

	const handleClick = (e: any) => {
		if (e.target.localName === 'button') {
			return;
		}
		setOpen(c => !c);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		clickEvent(isOpen);
	};

	return (
		<StyledAccordion isOpen={isOpen} onClick={handleClick}>
			<Title role='button' tabIndex={0} className='question'>
				<div>{heading}</div>
				<div
					css={`
						align-self: center;
						${isOpen && 'transform: rotate(180deg);'}
					`}
				>
					<Chevron />
				</div>
			</Title>
			<AnimateHeight duration={300} height={isOpen ? 'auto' : 0}>
				<ContentBlock isOpen={isOpen}>{children}</ContentBlock>
			</AnimateHeight>
		</StyledAccordion>
	);
};

export default Accordion;
