import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';

import { MoneyIllustrationSvg } from 'Assets/svg/product';

import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CashbackMissedWrapper = styled.div`
	display: flex;
	align-items: center;
	height: 7.5rem;
	width: 100%;
	background: ${colors.PURPS};
	box-shadow: 0 1px 10px 0 rgba(0, 0, 0, 0.1);
	border-radius: 3px;
	margin-bottom: 2.5rem;
	padding: 1.875rem;

	.cashback-missed-content {
		width: 100%;
		display: flex;
		justify-content: space-between;
		border-radius: 2px;

		.cashback-missed {
			display: flex;
			align-items: center;

			.money-svg {
				width: 3.4375rem;
				height: 3.75rem;
				margin-right: 1.25rem;
			}

			.cashback-missed-text {
				font-family: ${fonts.HALYARD.DISPLAY};
				color: ${colors.WHITE};
				margin-right: 0.75rem;
				float: left;
				padding-left: 1.0625rem;

				.major-text {
					font-family: ${fonts.HALYARD.DISPLAY};
					font-weight: 600;
					margin-bottom: 0.625rem;

					span {
						font-size: 1.25rem;
						font-weight: 600;
						text-align: center;
					}
				}

				.minor-text {
					font-weight: 300;

					span {
						font-size: 1rem;
					}
				}
			}
		}

		.cashback-missed-claim {
			margin: 1.25rem 0;
			text-align: center;
			background: ${colors.WHITE};
			box-shadow: 0 1.4px 4px rgba(0, 0, 0, 0.15);
			border-radius: 2px;
			padding: 0.5rem 1.5rem;
			cursor: pointer;

			span {
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 0.875rem;
				font-weight: 500;
				text-align: center;
				color: #3c5a99;
				line-height: 1.5rem;
			}
		}
	}

	.login-wrapper {
		display: none;
	}

	@media (max-width: 768px) {
		display: block;
		padding: 0.625rem;
		background: ${colors.GREY.EB};
		height: 100%;

		.cashback-missed-content {
			display: block;
			background: ${colors.WHITE};
			padding: 1.25rem 0.625rem;
			border-radius: 2px;

			.cashback-missed {
				display: flex;
				align-items: center;
				margin-bottom: 1.25rem;

				.money-svg {
					width: 3.4375rem;
					height: 3.75rem;
					margin-right: 1.25rem;
				}

				.cashback-missed-text {
					padding-left: 0;

					.major-text {
						font-family: ${fonts.HALYARD.DISPLAY};

						span {
							font-size: 1rem;
							color: ${colors.GREY_DS.G2};
							font-weight: normal;
						}

						margin-bottom: 0.625rem;
					}

					.minor-text {
						font-family: ${fonts.HALYARD.TEXT};

						span {
							font-size: 0.875rem;
							color: ${colors.GREY_DS.G2};
						}
					}
				}
			}

			.cashback-missed-claim {
				display: none;
			}
		}

		.login-wrapper {
			display: block;
		}
	}
`;

const CashbackMissed = ({ cashback, openLoginModal }: any) => (
	<CashbackMissedWrapper>
		<div className='cashback-missed-content'>
			<div className='cashback-missed'>
				<MoneyIllustrationSvg className='money-svg' />
				<div className='cashback-missed-text'>
					<div className='major-text'>
						<LSpan>
							{strings.formatString(
								strings.JUST_MISSED_CASHBACK,
								cashback,
							)}
						</LSpan>
					</div>
					<div className='minor-text'>
						<LSpan>{strings.CASHBACK_SIGN_IN}</LSpan>
					</div>
				</div>
			</div>
			<div
				className='cashback-missed-claim'
				onClick={() => {
					openLoginModal();
					trackEvent({
						eventName: 'Claim Cashback Button Clicked',
						'Cashback Amount': cashback,
					});
				}}
			>
				<LSpan>{strings.CLAIM_CASHBACK}</LSpan>
			</div>
			<LoginWrapper />
		</div>
	</CashbackMissedWrapper>
);

export default CashbackMissed;
