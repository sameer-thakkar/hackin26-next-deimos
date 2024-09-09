/* Packages */
import React, { useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { getRemValuesForStyling } from 'Utils/stylingUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ModalOverlay = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	bottom: 0;
	right: 0;
	width: 100%;
	height: 100%;
	z-index: 1000;
	background-color: ${colors.GREY[44]};
	opacity: 0.6;
`;

export const ModalWrapper = styled.div<{ $width: string }>`
	width: ${({ $width }) => $width};
	background-color: ${colors.WHITE};
	position: fixed;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	z-index: 1001;
	border-radius: 0.75rem;
	overflow: hidden;
	box-shadow: 0px 1px 4px rgba(0, 0, 0, 0.1), 0px 4px 22px rgba(0, 0, 0, 0.2);
`;

export const ModalContainer = styled.div`
	.modal-content-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		${getRemValuesForStyling({ 'margin-bottom': 16 }, true)}
	}
	.modal-content-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const SlimModal = ({
	children,
	alertComponent = null,
	onClose,
	width = '400px',
	closeOnOverlayClick = true,
}: {
	children?: React.ReactNode;
	alertComponent?: React.ReactNode;
	onClose?: Function;
	width?: string;
	closeOnOverlayClick?: boolean;
}) => {
	const [displayModal, setDisplayModal] = useState(true);
	const overlayClickHandler = () => {
		if (closeOnOverlayClick) {
			setDisplayModal(false);
		}

		onClose && onClose();
	};
	return (
		<Conditional if={displayModal}>
			<ModalOverlay
				onClick={overlayClickHandler}
				data-testid='modalOverlay'
			></ModalOverlay>
			<ModalWrapper $width={width}>
				<Conditional if={alertComponent}>{alertComponent}</Conditional>
				<ModalContainer>{children}</ModalContainer>
			</ModalWrapper>
		</Conditional>
	);
};

export default SlimModal;
