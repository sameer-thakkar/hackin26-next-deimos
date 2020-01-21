import React from 'react';
import PropTypes from 'prop-types';
import { Cookies } from 'react-cookie';
import { getBreakup, getCashbackAmount } from 'Utils/breakupUtils';
import { isFirstVisitToSecureLink } from 'Utils/bookingFlowUtils';
import Gen from 'Utils/gen';
import { USER_STATUS_WHILE_BOOKING } from 'Constants/constants';
import CashbackMissed from './cashbackMissed';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import Heading from './heading';
import LH2 from '../core/common/localizedTags/localizedHeading2';
import { showCashbackInfoSection } from 'Utils/hostUtils';
import ProductSvg from '../../../static/svg/product';
import CityUtils from 'Utils/cityUtils';

const CashbackSection = ({ product, booking, user, city, host, cookies }) => {
	const { bookingResponse } = booking;
	const { currency } = product;
	const defaultCurrency = CityUtils.getDefaultCurrency(city);
	const {
		pricePayableClientCurrencySymbol,
		totalCashback,
		bookedStatus,
	} = bookingResponse;
	const breakup = getBreakup(booking);
	const { localSymbol } = currency;
	const currencyPrefix = pricePayableClientCurrencySymbol || localSymbol;
	const cashbackAmount = totalCashback || getCashbackAmount(breakup);
	const cashback = `${currencyPrefix}${Gen.formatPriceValue(
		cashbackAmount,
		currency,
	)}`;
	if (cashbackAmount > 0 && showCashbackInfoSection(cookies, host)) {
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

CashbackSection.propTypes = {
	product: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	user: PropTypes.object,
	host: PropTypes.string.isRequired,
	cookies: PropTypes.instanceOf(Cookies).isRequired,
	city: PropTypes.object.isRequired,
};

export default CashbackSection;
