/* Node Dependencies */
import React, { useState } from 'react';
import { ReactNodeLike } from 'prop-types';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BannerContainer = styled.div`
	display: grid;
	background-color: ${colors.GREY_DS.G8};
	row-gap: 0.8rem;
	padding: 1.6rem 2.4rem;
	border-radius: 1.2rem;
	position: relative;

	@media (max-width: 768px) {
		padding: 1.6rem;
	}
`;

const IconTitle = styled.div`
	display: flex;
	column-gap: 0.8rem;
	align-items: center;
	span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	}
	svg {
		height: 2rem;
		width: 2rem;
	}

	@media (max-width: 768px) {
		max-width: 27.6rem;
	}
`;

const CloseIconWrapper = styled.div`
	position: absolute;
	right: 2rem;
	top: 1.6rem;
	cursor: pointer;
	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const Description = styled.div`
	max-width: 52rem;
	span {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
`;

const DismissableBanner = ({
	title,
	description,
	icon = null,
	onClose: onCloseProp,
}: {
	title: string;
	description?: string;
	icon?: ReactNodeLike;
	onClose?: Function;
}) => {
	const [isOpen, setIsOpen] = useState(true);
	const onClose = () => {
		if (onCloseProp) onCloseProp();
		setIsOpen(false);
	};

	if (!isOpen) return null;

	return (
		<BannerContainer>
			<IconTitle>
				<Conditional if={!!icon}>{icon}</Conditional>
				<span>{title}</span>
			</IconTitle>
			<Description>{description}</Description>
			<CloseIconWrapper>
				<CloseIcon onClick={onClose} />
			</CloseIconWrapper>
		</BannerContainer>
	);
};

export default DismissableBanner;
