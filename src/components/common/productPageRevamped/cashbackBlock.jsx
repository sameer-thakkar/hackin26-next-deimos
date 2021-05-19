import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import { getCashbackAmount, getCashbackString } from 'Utils/productUtils';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from './loginWrapper';
import BreakupItemTooltip from './priceBreakupItemWithTooltip';

import { getImgixUrl } from 'Utils/imageUtils';
import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CashbackInfoSection = styled.div`
	text-align: left;

	font-size: 1.2rem;
	color: ${colors.GREY['66']};

	display: flex;
	align-items: center;
	padding: 1.6em;
`;

const TooltipContainer = styled.div`
	font-family: ${fonts.HALYARD_TEXT};
	font-size: 1.2rem;

	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 2;
`;

const cashWings = isProductPage => (
	<Image
		src={getImgixUrl({
			url: !isProductPage
				? 'https://cdn-s3.headout.com/assets/gif/money.gif'
				: 'https://cdn-s3.headout.com/assets/images/discounted-futures/cashImage.png',
		})}
		width={isProductPage ? 2 : 3}
		height={isProductPage ? 2 : 3}
		tailwind='mr-.75'
	/>
);

export const CashbackBlock = props => {
	const { product, cookies, host, user, isProductPage } = props;
	const cashbackText = (
		<TooltipContainer>
			{getCashbackString(product)}
			<HelpBlackSvg className='cursor-pointer w-2 h-2 ml-1' />
		</TooltipContainer>
	);
	const cashbackAmount = getCashbackAmount(product);
	const tooltipText = user ? (
		<>
			<LSpan>
				{strings.formatString(
					strings.BBC_CASHBACK_INFO,
					cashbackAmount || '',
				)}
			</LSpan>
		</>
	) : (
		<>
			<LSpan>
				{strings.formatString(
					strings.BBC_LOGIN_INFO,
					cashbackAmount || '',
				)}
			</LSpan>
			<LoginWrapper user={user} />
		</>
	);
	return (
		<Conditional
			if={
				getCashbackString(product) &&
				showCashbackInfoSection(cookies, host)
			}
		>
			<CashbackInfoSection>
				{cashWings(isProductPage)}
				<BreakupItemTooltip
					text={cashbackText}
					tooltipHTML={tooltipText}
					position='tr'
					riggerCondition='click'
					tooltipType='cashback'
				/>
			</CashbackInfoSection>
		</Conditional>
	);
};

CashbackBlock.propTypes = {
	product: PropTypes.any.isRequired,
	cookies: PropTypes.any.isRequired,
	host: PropTypes.any.isRequired,
	user: PropTypes.any,
	isProductPage: PropTypes.bool,
};
