import React from 'react';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { getBreakup, getCashbackAmount } from 'Utils/breakupUtils';
import { isFirstVisitToSecureLink } from 'Utils/bookingFlowUtils';
import { formatPriceValue } from 'Utils/gen';
import { USER_STATUS_WHILE_BOOKING } from 'Constants/constants';
import CashbackMissed from './cashbackMissed';
import EmbedSvg from './embedSVG';
import { strings } from 'Constants/strings';
import Heading from './heading';
import LH2 from './localizedTags/localizedHeading2';
import ProductSvg from 'Static/svg/product.svg';
import { getDefaultCurrencyCode } from 'Utils/cityUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import { connect } from 'react-redux';
import { isNormalUser } from 'Utils/userUtils';

const CashbackSection = ({
	product,
	booking,
	user,
	city,
	cookies,
	showCashbackInfo,
}) => {
	const { bookingResponse } = booking;
	const { currency } = product;
	const defaultCurrency = getDefaultCurrencyCode(city);
	const {
		pricePayableClientCurrencySymbol,
		totalCashback,
		bookedStatus,
	} = bookingResponse;
	const breakup = getBreakup(booking);
	const { localSymbol } = currency;
	const currencyPrefix = pricePayableClientCurrencySymbol || localSymbol;
	const cashbackAmount = totalCashback || getCashbackAmount(breakup);
	const cashback = `${currencyPrefix}${formatPriceValue(
		cashbackAmount,
		currency,
	)}`;
	if (cashbackAmount > 0 && isNormalUser(cookies) && showCashbackInfo) {
		if (
			(isFirstVisitToSecureLink(booking) && user) ||
			bookedStatus === USER_STATUS_WHILE_BOOKING.LOGGED_IN
		) {
			return (
				<div className='cashback-confirm-wrapper'>
					<div className='cashback-confirm'>
						<div className='cashback-svg'>
							<EmbedSvg
								path={ProductSvg}
								symbolID='wallet-colored'
							/>
						</div>
						<div className='cashback-text'>
							<Heading className='confirm-page-heading'>
								<LH2>
									{strings.formatString(
										strings.CNFSM_YOU_GOT_CASHBACK,
										cashback,
									)}
								</LH2>
							</Heading>
						</div>
					</div>
				</div>
			);
		}
		return (
			<CashbackMissed currency={defaultCurrency} cashback={cashback} />
		);
	}
	return null;
};

const mapStateToProps = state => ({
	showCashbackInfo: getDomainConfig(state, ['showCashbackInfo']),
});

CashbackSection.propTypes = {
	product: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	user: PropTypes.object,
	host: PropTypes.string.isRequired,
	cookies: PropTypes.object.isRequired,
	city: PropTypes.object.isRequired,
	showCashbackInfo: PropTypes.bool.isRequired,
};

export default withCookies(connect(mapStateToProps, null)(CashbackSection));
