import React, { useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DrawerWrapper = styled.div<{ $isSelectScreenExperiment?: boolean }>`
	position: fixed;
	bottom: 0;
	left: 0;
	z-index: 100001;
	background: ${colors.WHITE};
	border-radius: 1.25rem 1.25rem 0px 0px;
	padding: 1.5rem 1.5rem 2rem;
	box-shadow: 0px -0.125rem 0.75rem rgba(84, 84, 84, 0.1);
	display: grid;
	margin-top: auto;
	grid-row-gap: 1.5rem;
	${({ $isSelectScreenExperiment }) =>
		$isSelectScreenExperiment &&
		`width: 100vw; right: 0; left: auto; bottom: 0; margin-bottom: -2.5rem;`}
	height: 100%;
	display: flex;
	flex-direction: column;
`;

const DrawerContainer = styled.div<{ $drawerStyles: any }>`
	.shadow {
		position: fixed;
		height: 100%;
		width: 100%;
		top: 0;
		left: 0;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.5);
	}
	${({ $drawerStyles }) => $drawerStyles}
`;

const CoreDrawerText = styled.div`
	.content-wrapper {
		display: grid;
		grid-row-gap: 1.5rem;
	}
	flex: 1;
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
	grid-template-columns: 1fr 1rem;
	grid-row-gap: 0.75rem;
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
	closeHandler?: any;
	contents?: any;
	isActive?: boolean;
	drawerStyles?: any;
	isSelectScreenExperiment?: boolean;
};

const Drawer = ({
	closeHandler,
	contents,
	isActive,
	className,
	heading,
	children,
	drawerStyles,
	isSelectScreenExperiment,
}: Props) => {
	const [isOpen, setIsOpen] = useState(isActive || false);
	const hide = isOpen ? '' : 'hide';
	const onClose = () => {
		if (closeHandler) closeHandler();
		else setIsOpen(false);
	};

	return (
		<DrawerContainer $drawerStyles={drawerStyles}>
			<div className='shadow' onClick={onClose} />
			<DrawerWrapper
				$isSelectScreenExperiment={isSelectScreenExperiment}
				className={`${className || ''} ${hide}`}
			>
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
