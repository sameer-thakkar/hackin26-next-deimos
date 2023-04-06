import React from 'react';
import styled from 'styled-components';

import { CrossSvg } from 'Assets/svg/crossIcon';
import { SmileSvg } from 'Assets/svg/smile';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const StyledPromoCodeStrip = styled.div<{ isComboSelectScreen?: boolean }>`
	width: 100%;
	background-color: ${colors.FADED_GREEN};
	padding: 16px;
	border-radius: 12px;
	margin: 2.67rem 0
		${({ isComboSelectScreen }) =>
			isComboSelectScreen ? '3.75rem' : '-2.5rem'};
	display: grid;
	grid-template-columns: 1fr 70fr 1fr;
	justify-content: left;
	align-items: center;
	grid-column-gap: 1.08rem;

	.smile-svg {
		height: 2.23rem;
		width: 2.23rem;
		path {
			stroke: ${colors.GREEN_3};
		}
	}
	.cross-svg {
		cursor: pointer;
	}

	.promo-notification {
		font-family: ${fonts.HALYARD};
		font-style: normal;
		font-weight: 600;
		font-size: 1.67rem;
		line-height: 2.23rem;
		color: ${colors.GREY_DS['G2']};
	}

	@media (max-width: 768px) {
		margin: ${({ isComboSelectScreen }) =>
			isComboSelectScreen ? '1.6rem 2.4rem' : '0 2.4rem -2rem'};
		width: unset;
		.promo-notification {
			font-size: 1.5rem;
			line-height: 2rem;
		}
		.smile-svg {
			height: 2rem;
			width: 2rem;
		}
	}
`;

const PromoBanner = ({
	// @ts-expect-error TS(7031): Binding element 'bannerNotification' implicitly ha... Remove this comment to see the full error message
	bannerNotification,
	isComboSelectScreen = false,
	// @ts-expect-error TS(7031): Binding element 'onClickCloseBanner' implicitly ha... Remove this comment to see the full error message
	onClickCloseBanner,
}) => {
	return (
		<StyledPromoCodeStrip isComboSelectScreen={isComboSelectScreen}>
			<SmileSvg className='smile-svg' />
			<span className='promo-notification'>{bannerNotification}</span>
			<CrossSvg className='cross-svg' onClick={onClickCloseBanner} />
		</StyledPromoCodeStrip>
	);
};

export default PromoBanner;
