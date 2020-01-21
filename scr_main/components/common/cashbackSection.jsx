import React from 'react';
import PropTypes from 'prop-types';
import { Cookies } from 'react-cookie';
import { getBreakup, getCashbackAmount, getCurrency } from 'Utils/breakupUtils';
import {
	isFirstVisitToSecureLink,
	showCashbackInfoSection,
} from 'Utils/bookingFlowUtils';
import Gen from 'Utils/gen';
import { USER_STATUS_WHILE_BOOKING } from 'Constants/constants';
import CashbackMissed from './cashbackMissed';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import Heading from './heading';
import LH2 from '../core/common/localizedTags/localizedHeading2';

const CashbackSection = ({ booking, user, currentCityCode, host, cookies }) => {
	const svg = require('static/svg/product.svg');
	const { bookingResponse } = booking;
	const {
		pricePayableClientCurrencySymbol,
		pricePayableClientCurrencyCode,
		totalCashback,
		bookedStatus,
	} = bookingResponse;
	const breakup = getBreakup(booking);
	const currency = getCurrency(breakup) || {
		localSymbol:
			pricePayableClientCurrencySymbol || pricePayableClientCurrencyCode,
	};
	const cashbackAmount = getCashbackAmount(breakup) || totalCashback;
	const cashback = Gen.formatPrice(cashbackAmount, currency);
	if (cashbackAmount > 0 && showCashbackInfoSection(cookies, host)) {
		if (
			(isFirstVisitToSecureLink(booking) && user) ||
			bookedStatus === USER_STATUS_WHILE_BOOKING.LOGGED_IN
		) {
			return (
				<div className='cashback-confirm-wrapper'>
					<div className='cashback-confirm'>
						<div className='cashback-svg'>
							<EmbedSvg path={svg} symbolID='wallet-colored' />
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
			<CashbackMissed
				currentCityCode={currentCityCode}
				cashback={cashback}
			/>
		);
	}
	return null;
};

CashbackSection.propTypes = {
	booking: PropTypes.object.isRequired,
	user: PropTypes.object,
	host: PropTypes.string.isRequired,
	cookies: PropTypes.instanceOf(Cookies).isRequired,
	currentCityCode: PropTypes.string.isRequired,
};

export default CashbackSection;
