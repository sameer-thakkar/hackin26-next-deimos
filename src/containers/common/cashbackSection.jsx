import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import CashbackMissed from 'Components/common/cashbackMissed';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

import { WalletColoredSvg } from 'Assets/svg/product';

import { isFirstVisitToSecureLink } from 'Utils/bookingFlowUtils';
import { getBreakupObject, getCashbackAmount } from 'Utils/breakupUtils';
import { formatPriceValue } from 'Utils/gen';
import { getDomainConfig } from 'Utils/stateUtils';
import { isNormalUser } from 'Utils/userUtils';

import { openLoginModal } from 'Actions/user';

import { USER_STATUS_WHILE_BOOKING } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CashbackConfirmWrapper = styled.div`
	margin-bottom: 4rem;
	background-color: ${colors.PURPS};
	padding: 2.8rem;

	.cashback-confirm {
		display: flex;
		align-items: center;
		padding: 0;
		margin: 0;

		.cashback-text {
			.confirm-page-heading {
				.heading {
					display: block;

					h2 {
						font-size: 2.4rem;
						font-family: ${fonts.HALYARD.DISPLAY};
						color: ${colors.WHITE};
					}
				}
			}
		}

		.cashback-svg {
			margin-right: 2rem;
			transform: translateY(3px);

			svg {
				width: 3rem;
				height: 3rem;
			}
		}
	}

	@media (max-width: 768px) {
		background-color: ${colors.GREY.EB};
		padding: 2.4rem;

		.cashback-confirm {
			background-color: ${colors.WHITE};
			padding: 2rem;
			display: flex;
			align-items: center;

			.cashback-text {
				.confirm-page-heading {
					.heading {
						h2 {
							font-size: 1.6rem;
							font-weight: normal;
							color: ${colors.GREY_DS.G2};
						}
					}
				}
			}

			.cashback-svg {
				transform: translateY(0);
			}
		}
	}
`;

const CashbackSection = ({
	product,
	booking,
	user,
	cookies,
	showCashbackInfo,
	openLoginModal,
}) => {
	const { bookingResponse } = booking;
	const { currency } = product;
	const { pricePayableClientCurrencySymbol, totalCashback, bookedStatus } =
		bookingResponse;
	const breakup = getBreakupObject(booking);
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
				<CashbackConfirmWrapper>
					<div className='cashback-confirm'>
						<div className='cashback-svg'>
							<WalletColoredSvg />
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
				</CashbackConfirmWrapper>
			);
		}

		return (
			<CashbackMissed
				cashback={cashback}
				openLoginModal={openLoginModal}
			/>
		);
	}

	return null;
};

const mapStateToProps = state => ({
	showCashbackInfo: getDomainConfig(state)?.['showCashbackInfo'],
});

const mapDispatchToProps = {
	openLoginModal,
};

CashbackSection.propTypes = {
	product: PropTypes.object,
	booking: PropTypes.object,
	user: PropTypes.object,
	host: PropTypes.string,
	cookies: PropTypes.object,
	showCashbackInfo: PropTypes.bool,
	openLoginModal: PropTypes.func.isRequired,
};

export default withCookies(
	connect(mapStateToProps, mapDispatchToProps)(CashbackSection),
);
