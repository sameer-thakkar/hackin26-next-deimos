import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DrawerWrapper = styled.div`
	position: fixed;
	bottom: 0;
	left: 0;
	z-index: 1001;
	background: ${colors.WHITE};
	border-radius: 2rem 2rem 0px 0px;
	padding: 2.4rem 2.4rem 3.2rem;
	box-shadow: 0px -0.2rem 1.2rem rgba(84, 84, 84, 0.1);
	display: grid;
	margin-top: auto;
	grid-row-gap: 2.4rem;
`;

const DrawerContainer = styled.div`
	.shadow {
		position: fixed;
		height: 100%;
		width: 100%;
		top: 0;
		left: 0;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.5);
	}
`;

const CoreDrawerText = styled.div`
	.content-wrapper {
		display: grid;
		grid-row-gap: 2.4rem;
	}
	span,
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY['44']};
		b {
			font-weight: 500;
		}
	}
`;

const Separator = styled.div`
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

const HeadingContainer = styled.div`
	display: grid;
	grid-template-columns: 1fr 1.6rem;
	grid-row-gap: 1.2rem;
	align-items: center;
	${Separator} {
		grid-column: 1 / 3;
	}
	.close-icon {
		grid-column: 2 / 3;
		grid-row: 1;
	}
`;

const HeadingText = styled.div`
	grid-column: 1 / 2;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
`;

type Props = {
    children?: any;
    heading?: string;
    className?: string;
    show?: boolean;
};

// @ts-expect-error TS(2339): Property 'closeHandler' does not exist on type 'Pr... Remove this comment to see the full error message
const Drawer = ({ closeHandler, contents, isActive, className, heading, children, }: Props) => {
	const [isOpen, setIsOpen] = React.useState(isActive || false);
	const hide = isOpen ? '' : 'hide';
	const onClose = () => {
		if (closeHandler) closeHandler();
		else setIsOpen(false);
	};

	return (
		<DrawerContainer>
			<div className='shadow' onClick={onClose} />
			<DrawerWrapper className={`${className || ''} ${hide}`}>
				<HeadingContainer>

					<Conditional if={heading}>
						<HeadingText>{heading}</HeadingText>
						<Separator />
					</Conditional>
					<CloseIcon onClick={onClose} className='close-icon' />
				</HeadingContainer>
				<CoreDrawerText>{contents || children}</CoreDrawerText>
			</DrawerWrapper>
		</DrawerContainer>
	);
};

export default Drawer;
