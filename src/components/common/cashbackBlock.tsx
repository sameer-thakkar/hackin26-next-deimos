import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';

import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';

import { showCashbackInfoSection } from 'Utils/hostUtils';
import { getCashbackAmount, getCashbackString } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import BreakupItemTooltip from './priceBreakupItemWithTooltip';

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

// @ts-expect-error TS(7031): Binding element 'product' implicitly has an 'any' ... Remove this comment to see the full error message
export const CashbackBlock = ({ product, cookies, host, user }) => {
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
					// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
					position='tr'
					riggerCondition='click'
					tooltipType='cashback'
				/>
			</CashbackInfoSection>
		</Conditional>
	);
};
