/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
/* Constants */
import { strings } from 'Constants/strings';
/* SVG */
import EmbedSvg from 'Components/common/embedSVG';
import TourListPageSVG from 'Static/svg/feed-page.svg';
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const StyledSafeFlag = styled.div`
	position: absolute;
	top: ${({ isProductPage }) => (isProductPage ? '2.3em' : '1.2em')};
	left: ${({ isProductPage, isModal }) =>
		isProductPage ? '3.2em' : isModal ? '2.4em' : '2.2em'};
	display: grid;
	grid-template-columns: auto 1fr;
	padding: 0.4em 0.8em 0.4em 0;
	grid-gap: 0.8em;
	background: ${colors.WHITE};
	${({ hasShadow }) =>
		hasShadow ? 'box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);' : ''};
	border-radius: 0 0.2em 0.2em 0;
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
	}
`;

const Label = styled.div`
	font-family: ${fonts.GRAPHIK};
	font-style: ${fonts.FONT_WEIGHT.NORMAL};
	font-weight: 500;
	font-size: ${({ isProductPage, isMobile }) =>
		isMobile ? '1.2em' : isProductPage ? '1.4em' : '1.2em'};
	line-height: 1em;
	color: ${colors.DARK_BLUE};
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
			<EmbedSvg
				className='shield-icon'
				path={TourListPageSVG}
				symbolID='green-shield'
			/>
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
