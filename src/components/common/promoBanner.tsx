import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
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
	margin: 1.6687rem 0
		${({ isComboSelectScreen }) =>
			isComboSelectScreen ? '2.3438rem' : '-1.5625rem'};
	display: grid;
	grid-template-columns: 1fr 70fr 1fr;
	justify-content: left;
	align-items: center;
	grid-column-gap: 0.675rem;

	.smile-svg {
		height: 1.3938rem;
		width: 1.3938rem;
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
		font-size: 1.0437rem;
		line-height: 1.3938rem;
		color: ${colors.GREY_DS['G2']};
	}

	@media (max-width: 768px) {
		margin: ${({ isComboSelectScreen }) =>
			isComboSelectScreen ? '1rem 1.5rem' : '0 1.5rem -1.25rem'};
		width: unset;
		.promo-notification {
			font-size: 0.9375rem;
			line-height: 1.25rem;
		}
		.smile-svg {
			height: 1.25rem;
			width: 1.25rem;
		}
	}
`;

type promoBannerType = {
	bannerNotification: string;
	isComboSelectScreen?: boolean;
	onClickCloseBanner?: () => void;
};

const PromoBanner = ({
	bannerNotification,
	isComboSelectScreen = false,
	onClickCloseBanner,
}: promoBannerType) => {
	return (
		<StyledPromoCodeStrip isComboSelectScreen={isComboSelectScreen}>
			<SmileSvg className='smile-svg' />
			<span className='promo-notification'>{bannerNotification}</span>
			<CrossSvg
				className='cross-svg'
				onClick={onClickCloseBanner}
				aria-label='Close banner'
			/>
		</StyledPromoCodeStrip>
	);
};

export default PromoBanner;
