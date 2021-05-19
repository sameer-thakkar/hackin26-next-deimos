/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
/* Constants */
import { strings } from 'Constants/strings';
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import { GreenShieldSvg } from 'Assets/svg/feedPage';

const StyledSafeFlag = styled.div`
	position: absolute;
	top: ${({ isProductPage }) => (isProductPage ? '1.6em' : '1.2em')};
	left: ${({ isProductPage, isModal }) =>
		isProductPage ? '3em' : isModal ? '2.4em' : '2.2em'};
	display: grid;
	grid-template-columns: auto 1fr;
	padding: 0.6em 0.8em 0.6em 0;
	grid-gap: 0.8em;
	background: ${colors.WHITE};
	${({ hasShadow }) =>
		hasShadow ? 'box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);' : ''};
	border-radius: 0 0.4em 0.4em 0;
	z-index: 9;
	.shield-icon {
		height: ${({ isProductPage, isMobile }) =>
			isMobile
				? isProductPage
					? '1.1em'
					: '1.1em'
				: isProductPage
				? '1.34em'
				: '1.1em'};
		width: ${({ isProductPage, isMobile }) =>
			isMobile
				? isProductPage
					? '1.1em'
					: '1.1em'
				: isProductPage
				? '1.34em'
				: '1.1em'};
		transform: translateX(-50%) scale(2.545);
	}
	@media (max-width: 768px) {
		${({ isProductCard }) => !isProductCard && `left: 3.2em;`}
	}
`;

const Label = styled.div`
	font-family: inherit;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-size: ${({ isProductPage, isMobile }) =>
		isMobile ? '1.2em' : isProductPage ? '1.4em' : '1.2em'};
	line-height: 1em;
	transform: translateY(-3.5%);
	color: ${colors.GREY['44']};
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
