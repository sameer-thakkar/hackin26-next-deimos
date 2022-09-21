/* Packages */
import React, { useState } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Components */
import Conditional from 'Components/common/conditional';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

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

const ModalWrapper = styled.div`
	width: 400px;
	background-color: ${colors.WHITE};
	position: fixed;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	z-index: 1001;
	border-radius: 1.2rem;
	overflow: hidden;
	box-shadow: 0px 1px 4px rgba(0, 0, 0, 0.1), 0px 4px 22px rgba(0, 0, 0, 0.2);
`;

const ModalContainer = styled.div`
	.modal-content-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		${getRemValuesForStyling({ 'margin-bottom': 16 }, true)}
	}
	.modal-content-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const SlimModal = ({ children, alertComponent, onDismiss = null }) => {
	const [displayModal, setDisplayModal] = useState(true);
	const overlayClickHandler = () => {
		setDisplayModal(false);
		onDismiss && onDismiss();
	};
	return (
		<Conditional if={displayModal}>
			<ModalOverlay onClick={overlayClickHandler}></ModalOverlay>
			<ModalWrapper>
				<Conditional if={alertComponent}>{alertComponent}</Conditional>
				<ModalContainer>{children}</ModalContainer>
			</ModalWrapper>
		</Conditional>
	);
};

export default SlimModal;
