import Conditional from 'Components/core/common/conditional';
import ProductUtils from 'Utils/productUtils';
import React from 'react';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import Help from '../../../static/svg/desktop/help';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import EmbedSvg from 'Components/core/common/embedSVG';
import PropTypes from 'prop-types';
const productPageSvg = require('../../../static/svg/product-page.svg');

const cashWings = <EmbedSvg path={productPageSvg} symbolID='cash-wings' />;

export const CashbackBlock = props => {
	const { product, cookies, host, user } = props;
	const cashbackText = (
		<div className='tooltip-container'>
			{ProductUtils.getCashbackString(product)}
			<img src={Help} className='tooltip-icon' />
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
		<React.Fragment>
			<Conditional
				if={
					ProductUtils.getCashbackString(product) &&
					showCashbackInfoSection(cookies, host)
				}
			>
				<div className='cashback-info-section'>
					<div className='display-flex'>
						{cashWings}
						<BreakupItemTooltip
							text={cashbackText}
							tooltipHTML={tooltipText}
							position='tr'
							riggerCondition='click'
						/>
					</div>
				</div>
			</Conditional>
		</React.Fragment>
	);
};

CashbackBlock.propTypes = {
	product: PropTypes.any.isRequired,
	cookies: PropTypes.any.isRequired,
	host: PropTypes.any.isRequired,
	user: PropTypes.any.isRequired,
};
