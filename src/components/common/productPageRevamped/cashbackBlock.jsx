import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import Conditional from 'Components/common/conditional';
import { getCashbackAmount, getCashbackString } from 'Utils/productUtils';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BreakupItemTooltip from './priceBreakupItemWithTooltip';
import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import LoginWrapper from 'Components/common/loginWrapper';

const CashbackInfoSection = styled.div`
	text-align: left;

	font-size: 1.2rem;
	color: ${colors.GREY['66']};

	display: flex;
	align-items: center;
	padding: 1.6em;
`;

const TooltipContainer = styled.div`
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 1.2rem;

	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 2;
`;

const LoginInfoContainer = styled.div`
	margin-bottom: 1.6em;
`;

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
			<LSpan className='block'>
				{strings.formatString(
					strings.BBC_CASHBACK_INFO,
					cashbackAmount || '',
				)}
			</LSpan>
		</>
	) : (
		<>
			<LoginInfoContainer>
				<LSpan className='block'>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAmount || '',
					)}
				</LSpan>
			</LoginInfoContainer>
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
	product: PropTypes.any,
	cookies: PropTypes.any,
	host: PropTypes.any,
	user: PropTypes.any,
	isProductPage: PropTypes.bool,
};
