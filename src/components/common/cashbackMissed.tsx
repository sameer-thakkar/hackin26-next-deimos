import React from 'react';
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
	height: 12rem;
	width: 100%;
	background: ${colors.PURPS};
	box-shadow: 0 1px 10px 0 rgba(0, 0, 0, 0.1);
	border-radius: 3px;
	margin-bottom: 4rem;
	padding: 3rem;

	.cashback-missed-content {
		width: 100%;
		display: flex;
		justify-content: space-between;
		border-radius: 2px;

		.cashback-missed {
			display: flex;
			align-items: center;

			.money-svg {
				width: 5.5rem;
				height: 6rem;
				margin-right: 2rem;
			}

			.cashback-missed-text {
				font-family: ${fonts.HALYARD.DISPLAY};
				color: ${colors.WHITE};
				margin-right: 1.2rem;
				float: left;
				padding-left: 1.7rem;

				.major-text {
					font-family: ${fonts.HALYARD.DISPLAY};
					font-weight: 600;
					margin-bottom: 1rem;

					span {
						font-size: 2rem;
						font-weight: 600;
						text-align: center;
					}
				}

				.minor-text {
					font-weight: 300;

					span {
						font-size: 1.6rem;
					}
				}
			}
		}

		.cashback-missed-claim {
			margin: 2rem 0;
			text-align: center;
			background: ${colors.WHITE};
			box-shadow: 0 1.4px 4px rgba(0, 0, 0, 0.15);
			border-radius: 2px;
			padding: 0.8rem 2.4rem;
			cursor: pointer;

			span {
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 1.4rem;
				font-weight: 500;
				text-align: center;
				color: #3c5a99;
				line-height: 2.4rem;
			}
		}
	}

	.login-wrapper {
		display: none;
	}

	@media (max-width: 768px) {
		display: block;
		padding: 1rem;
		background: ${colors.GREY.EB};
		height: 100%;

		.cashback-missed-content {
			display: block;
			background: ${colors.WHITE};
			padding: 2rem 1rem;
			border-radius: 2px;

			.cashback-missed {
				display: flex;
				align-items: center;
				margin-bottom: 2rem;

				.money-svg {
					width: 5.5rem;
					height: 6rem;
					margin-right: 2rem;
				}

				.cashback-missed-text {
					padding-left: 0;

					.major-text {
						font-family: ${fonts.HALYARD.DISPLAY};

						span {
							font-size: 1.6rem;
							color: ${colors.GREY_DS.G2};
							font-weight: normal;
						}

						margin-bottom: 1rem;
					}

					.minor-text {
						font-family: ${fonts.HALYARD.TEXT};

						span {
							font-size: 1.4rem;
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
