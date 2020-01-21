import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';
import productSvg from '../../../static/svg/product';

const getBannerContent = (cashback, localSymbol, creditValue, slug) => (
	<div className='cashback-missed-wrapper'>
		<div className='cashback-missed-content'>
			<div className='cashback-missed'>
				<EmbedSvg
					className='money-svg'
					path={productSvg}
					symbolID='money-illustration'
				/>
				<div className='cashback-missed-text'>
					<div className='major-text'>
						<LSpan>
							{strings.formatString(
								strings.CNF_MISSED_CASHBACK,
								cashback || `${localSymbol}${creditValue}`,
							)}
						</LSpan>
					</div>
					<div className='minor-text'>
						<LSpan>
							{strings.formatString(
								strings.CNF_CASHBACK_SIGN_IN,
								`${localSymbol}${creditValue}`,
							)}
						</LSpan>
					</div>
				</div>
			</div>
			<div className='cashback-missed-claim'>
				<a
					href={`https://www.headout.com/cashback/${slug}`}
					className='block cashback-claim-link'
				>
					<LSpan>{strings.CNF_CLAIM_NOW}</LSpan>
				</a>
			</div>
		</div>
	</div>
);

const CashbackMissed = ({ currency, cashback }) => {
	const { code, localSymbol } = currency;
	switch (code) {
		case 'USD':
			return getBannerContent(cashback, localSymbol, '10', 'cashbackusa');
		case 'AED':
			return getBannerContent(cashback, localSymbol, '20', 'cashbackuae');
		case 'SGD':
			return getBannerContent(
				cashback,
				localSymbol,
				'10',
				'cashbacksingapore',
			);
		case 'AUD':
			return getBannerContent(
				cashback,
				localSymbol,
				'10',
				'cashbackaustralia',
			);
		case 'EUR':
			return getBannerContent(
				cashback,
				localSymbol,
				'6',
				'cashbackeurope',
			);
		case 'GBP':
			return getBannerContent(
				cashback,
				localSymbol,
				'5',
				'cashbackunitedkingdom',
			);
		case 'THB':
			return getBannerContent(
				cashback,
				localSymbol,
				'40',
				'cashbackbangkok',
			);
		default:
			return null;
	}
};

CashbackMissed.propTypes = {
	currency: PropTypes.object.isRequired,
	cashback: PropTypes.string,
};

export default CashbackMissed;
