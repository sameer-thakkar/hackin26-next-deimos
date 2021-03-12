import React from 'react';
import styled from 'styled-components';
import { CHEVRON } from 'Assets/commonSvgs';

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
		font-family: Graphik;
		font-weight: 600;
		font-size: 16px;
		line-height: 24px;
	}
	:focus {
		outline: none;
	}
`;

const ContentBlock = styled.div<{ isOpen: boolean }>`
	display: ${({ isOpen }) => (isOpen ? 'block' : 'none')};
	:focus {
		outline: none;
	}
`;

const Accordion: React.FC<{
	heading: string;
	isOpenOverride?: boolean;
	clickEvent?: (isOpen?: boolean) => void | undefined;
}> = ({ heading, children, isOpenOverride = false, clickEvent }) => {
	const [isOpen, setOpen] = React.useState(false || isOpenOverride);

	React.useEffect(() => {
		setOpen(isOpenOverride);
	}, [isOpenOverride]);

	const handleClick = e => {
		if (e.target.localName === 'button') {
			return;
		}
		setOpen(c => !c);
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
					<CHEVRON />
				</div>
			</Title>
			<ContentBlock isOpen={isOpen}>{children}</ContentBlock>
		</StyledAccordion>
	);
};

export default Accordion;
