import React from 'react';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';
import Conditional from 'Components/core/common/conditional';
import ProductUtils, { getCashbackString } from 'Utils/productUtils';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import CheckoutSvg from 'Static/svg/desktop/checkoutPage.svg';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import ImageUtils from 'Utils/imageUtils';
import EmbedSVG from 'Components/core/common/embedSVG';

const cashWings = (isProductPage) => (
	<Image
		src={ImageUtils.getImgixUrl({
			url: !isProductPage
				? 'https://cdn-s3.headout.com/assets/gif/money.gif'
				: 'https://cdn-s3.headout.com/assets/images/discounted-futures/cashImage.png',
		})}
		width={isProductPage ? 2 : 3}
		height={isProductPage ? 2 : 3}
		tailwind='mr-.75'
	/>
);

export const CashbackBlock = (props) => {
	const { product, cookies, host, user, isProductPage } = props;
	const cashbackText = (
		<div className='tooltip-container'>
			{getCashbackString(product)}
			<EmbedSVG
				path={CheckoutSvg}
				symbolID='help-black'
				className='cursor-pointer w-2 h-2 ml-1'
			/>
		</div>
	);
	const cashbackAmount = ProductUtils.getCashbackAmount(product);
	const tooltipText = user ? (
		<div className='product-page-tooltip'>
			<LSpan>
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
			<LoginWrapper user={user} />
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
				<div className='display-flex'>
					{cashWings(isProductPage)}
					<BreakupItemTooltip
						text={cashbackText}
						tooltipHTML={tooltipText}
						position='tr'
						riggerCondition='click'
					/>
				</div>
			</div>
		</Conditional>
	);
};

CashbackBlock.propTypes = {
	product: PropTypes.any.isRequired,
	cookies: PropTypes.any.isRequired,
	host: PropTypes.any.isRequired,
	user: PropTypes.any.isRequired,
	isProductPage: PropTypes.bool,
};
