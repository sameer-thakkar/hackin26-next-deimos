/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Assets */
import { GreenShieldSvg } from 'Assets/svg/feedPage';

const StyledSafeFlag = styled.div`
	position: absolute;
	top: ${({ isProductPage }) => (isProductPage ? '1.6em' : '1.2em')};
	left: ${({ isProductPage, isModal }) =>
		isProductPage ? '3em' : isModal ? '2.4em' : '2.2em'};

	display: flex;
	align-items: center;
	padding: 0.6em 0.8em 0.6em 0;
	height: ${({ isProductCard }) => (isProductCard ? '2rem' : '2.2rem')};
	background: ${colors.WHITE};

	${({ hasShadow }) =>
		hasShadow &&
		'box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);'};

	border-radius: 0 0.2em 0.2em 0;
	z-index: 9;

	.shield-icon {
		height: ${({ isProductPage, isMobile }) =>
			isMobile
				? isProductPage
					? '1.1em'
					: '1.1em'
				: isProductPage
				? '1.2rem'
				: '1.1em'};
		width: ${({ isProductPage, isMobile }) =>
			isMobile
				? isProductPage
					? '1.1em'
					: '1.1em'
				: isProductPage
				? '1.2em'
				: '1.1em'};
		transform: translateX(-50%) scale(2.636363636);
	}

	@media (max-width: 768px) {
		${({ isProductCard }) => !isProductCard && `left: 3.2em;`}
		height: 2.1rem;
	}
`;

const Label = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	font-weight: 400 !important;
	color: ${colors.OKAY_GREEN};
	margin-left: 0.7rem;
	transform: translateY(-0.05rem);

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

const SafeFlag = ({
	shadow = true,
	isModal,
	isProductCard,
	isMobile = false,
	isProductPage,
}) => {
	return (
		<StyledSafeFlag
			hasShadow={shadow}
			className='safe-flag'
			isMobile={isMobile}
			isProductCard={isProductCard}
			isModal={isModal}
			isProductPage={isProductPage}
		>
			<GreenShieldSvg className='shield-icon' />
			<Label isProductPage={isProductPage} isMobile={isMobile}>
				{strings.SAFE_EXPERIENCE.FLAG_TEXT}
			</Label>
		</StyledSafeFlag>
	);
};

SafeFlag.propTypes = {
	shadow: PropTypes.bool,
	isModal: PropTypes.bool,
	isProductCard: PropTypes.bool,
	isMobile: PropTypes.bool,
};

export default SafeFlag;
