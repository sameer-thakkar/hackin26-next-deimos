import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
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
	margin-bottom: 2.5rem;
	background-color: ${colors.PURPS};
	padding: 1.75rem;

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
						font-size: 1.5rem;
						font-family: ${fonts.HALYARD.DISPLAY};
						color: ${colors.WHITE};
					}
				}
			}
		}

		.cashback-svg {
			margin-right: 1.25rem;
			transform: translateY(3px);

			svg {
				width: 1.875rem;
				height: 1.875rem;
			}
		}
	}

	@media (max-width: 768px) {
		background-color: ${colors.GREY.EB};
		padding: 1.5rem;

		.cashback-confirm {
			background-color: ${colors.WHITE};
			padding: 1.25rem;
			display: flex;
			align-items: center;

			.cashback-text {
				.confirm-page-heading {
					.heading {
						h2 {
							font-size: 1rem;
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

type CashbackSectionProps = {
	product?: any;
	booking?: any;
	user?: any;
	host?: string;
	cookies?: any;
	showCashbackInfo?: boolean;
	openLoginModal: (...args: any[]) => any;
	breakup?: any;
};

const CashbackSection = ({
	product,
	booking,
	user,
	cookies,
	showCashbackInfo,
	openLoginModal,
	breakup,
}: CashbackSectionProps) => {
	const { bookingResponse } = booking;
	const { currency } = product;
	const { pricePayableClientCurrencySymbol, totalCashback, bookedStatus } =
		bookingResponse;
	const { localSymbol } = currency;
	const currencyPrefix = pricePayableClientCurrencySymbol || localSymbol;
	const cashbackAmount = totalCashback || getCashbackAmount(breakup);
	// @ts-expect-error TS(2554): Expected 5 arguments, but got 2.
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

const mapStateToProps = (state: any) => ({
	showCashbackInfo: getDomainConfig(state)?.['showCashbackInfo'],
	breakup: getBreakupObject(state),
});

const mapDispatchToProps = {
	openLoginModal,
};

export default withCookies(
	connect(mapStateToProps, mapDispatchToProps)(CashbackSection),
);
