import React from 'react';
import PropTypes from 'prop-types';
import Conditional from 'Components/common/conditional';
import { getCashbackAmount, getCashbackString } from 'Utils/productUtils';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';
import { CashWings } from 'Assets/commonSvgs';

export const CashbackBlock = props => {
	const { product, cookies, host, user, isProductPage } = props;
	const cashbackText = (
		<div className='tooltip-container flex'>
			{getCashbackString(product)}
			<HelpBlackSvg className='cursor-pointer w-2 h-2 ml-1' />
		</div>
	);
	const cashbackAmount = getCashbackAmount(product);
	const tooltipText = user ? (
		<div className='product-page-tooltip'>
			<LSpan className='block'>
				{strings.formatString(
					strings.BBC_CASHBACK_INFO,
					cashbackAmount || '',
				)}
			</LSpan>
		</div>
	) : (
		<div>
			<LSpan>
				{strings.formatString(
					strings.BBC_LOGIN_INFO,
					cashbackAmount || '',
				)}
			</LSpan>
			<LoginWrapper className='mt-1' user={user} />
		</div>
	);
	return (
		<Conditional
			if={
				getCashbackString(product) &&
				showCashbackInfoSection(cookies, host)
			}
		>
			<div className='cashback-info-section'>
				<div className='flex'>
					<CashWings staticWings={isProductPage} />
					<BreakupItemTooltip
						className='ml-.5'
						text={cashbackText}
						tooltipHTML={tooltipText}
						position='tr'
						riggerCondition='click'
						tooltipType='cashback'
					/>
				</div>
			</div>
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
