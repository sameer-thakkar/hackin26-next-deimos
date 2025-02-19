/* Node Dependencies */
import type { ReactNode } from 'react';
import React, { useState } from 'react';
import type { ReactNodeLike } from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BannerContainer = styled.div`
	display: grid;
	background-color: ${colors.GREY_DS.G8};
	row-gap: 0.5rem;
	padding: 1rem 1.5rem;
	border-radius: 0.75rem;
	position: relative;

	@media (max-width: 768px) {
		padding: 1rem;
	}
`;

const IconTitle = styled.div`
	display: flex;
	column-gap: 0.5rem;
	align-items: center;
	span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	}
	svg {
		height: 1.25rem;
		width: 1.25rem;
	}

	@media (max-width: 768px) {
		max-width: 17.25rem;
	}
`;

const CloseIconWrapper = styled.div`
	position: absolute;
	right: 1.25rem;
	top: 1rem;
	cursor: pointer;
	svg {
		height: 1rem;
		width: 1rem;
	}
`;

const Description = styled.div`
	max-width: 32.5rem;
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
				<Conditional if={!!icon}>{icon as ReactNode}</Conditional>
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
