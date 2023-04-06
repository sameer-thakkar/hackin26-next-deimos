import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import MicroauthVerification from 'Components/common/microauthVerification';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';

import { AlertIconSvg } from 'Assets/svg/alert/AlertIconSvg';

import { setBookingFlowVariablesInDataLayer } from 'Utils/analytics';
import {
	bookingFlowPush,
	bookingFlowReplace,
	resetBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	getBookingStage,
	getMicroauthDetails,
	getMicroauthVerificationStatus,
} from 'Utils/bookingUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { getMobileHeaderHeight } from 'Utils/gen';
import { error, warn } from 'Utils/logUtils';
import {
	changeStageToMicroauth,
	handleBookingStage,
	initiateVerification,
	mapDispatchToProps,
	mapStateToProps,
	scrollToInfoSection,
	sendMicroauthEvent,
	shakeInputFieldWrapper,
} from 'Utils/microauthScreen';
import { smoothScroll } from 'Utils/scrollUtils';
import {
	isParsedAmountValid,
	isValidAmount,
	parseValidatedAmount,
} from 'Utils/validationUtils';

import {
	BOOKING_FLOW_STAGE,
	MICROAUTH_EVENT,
	MICROAUTH_STATUS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const MicroauthPageContainer = styled.div`
	.microauth-page-body {
		padding: 0 2.5em;
		background-color: ${colors.WHITE};

		.microauth-wrapper {
			.microauth-section {
				padding: 2.5rem 0;
				border-top: 0.1em solid ${colors.GREY.EB};

				&.top-section {
					border-top-color: ${colors.TRANSPARENT};

					span {
						font-weight: 300;
					}
				}

				&.primary-section {
					.section-text {
						margin-bottom: 1rem;
					}
				}

				&.details-section {
					.section-heading {
						display: flex;
					}
				}

				&.info-section {
					scroll-margin-top: 5.2rem;
				}

				.section-heading {
					svg {
						width: 2em;
						height: 2em;
						margin-right: 1rem;
						fill: ${colors.PURPS};
					}

					h2 {
						font-size: 2rem;
						font-weight: 400;
						font-family: ${fonts.HALYARD.DISPLAY};
						color: ${colors.GREY['44']};
					}

					h3 {
						font-size: 2rem;
						font-weight: 400;
						font-family: ${fonts.HALYARD.DISPLAY};
						color: ${colors.GREY['44']};
					}

					&.primary-heading {
						display: flex;
						align-items: center;
					}

					&.failed-heading {
						margin-top: 2rem;

						h3 {
							color: ${colors.WARNING_RED};
							font-family: ${fonts.HALYARD.TEXT};
							${getFontDetailsByLabel(
								TYPE_LABELS.UI_LABEL_MEDIUM,
							)};
						}
					}
				}

				.microauth-tooltip {
					cursor: help;

					span {
						color: ${colors.CYAN};
						font-size: 1.2em;

						&:hover {
							text-decoration: underline;
						}
					}
				}

				.section-text {
					white-space: pre-line;
					margin-top: 1rem;

					> p,
					> span {
						font-family: ${fonts.HALYARD.TEXT};
						${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
					}
				}

				.section-verify {
					margin-bottom: 0.5rem;

					.input-field-wrapper {
						width: 20em;
						margin: 2rem 0;

						.field-wrapper {
							padding-bottom: 0.2em;
							margin-right: 2em;

							.input-field-validated-wrapper {
								display: flex;
								align-items: flex-end;
								border-bottom: 2px solid ${colors.GREY.E7};

								&.error {
									border-bottom: 2px solid
										${colors.CANDY_PINK};
								}

								.input-field-animated-wrapper {
									flex: 1;

									.input-field-animated {
										display: flex;

										input {
											-webkit-appearance: textfield;
											-moz-appearance: textfield;
											appearance: textfield;
											margin: 0;
										}

										.input-field-prefix-wrapper {
											display: flex;
											align-items: flex-end;
											padding: 0 0.4em 0.9em 0;

											.input-field-prefix {
												line-height: 1;
												font-size: 1.5rem;
											}
										}

										input {
											padding-bottom: 0.34em;
											background-color: ${colors.TRANSPARENT};

											&:focus,
											&.filled {
												+ label {
													visibility: hidden;
												}
											}
										}

										label {
											left: 1em;
										}
									}
								}

								.error-feedback {
									white-space: nowrap;
									margin-bottom: 0.8em;
									font-size: 1.2em;

									&.correct {
										color: ${colors.OKAY_GREEN};
									}

									&.wrong {
										color: ${colors.CANDY_PINK};
									}

									svg {
										width: 1.4em;
										height: 1.4em;
									}
								}
							}
						}
					}

					.verification-button {
						text-transform: uppercase;
						color: ${colors.WHITE};
						background: ${colors.PURPS};
						border-radius: 0.2rem;
						cursor: pointer;
						display: flex;
						justify-content: center;
						align-items: center;
						padding: 1.5em 0;
						min-width: 18rem;
						text-align: center;

						&.verifying {
							animation: pulse 1.2s infinite;

							@keyframes pulse {
								0% {
									background: ${colors.GREY['9A']};
								}

								50% {
									background: ${colors.GREY['6A']};
								}

								100% {
									background: ${colors.GREY['9A']};
								}
							}
						}

						&.disabled {
							background: ${colors.GREY['9A']};
						}

						span {
							font-size: 1.6em;
							font-weight: 500;
							font-family: ${fonts.HALYARD.DISPLAY};
							line-height: 1;
						}
					}
				}
			}
		}
	}
`;

type Props = {
	product?: any;
	pricing?: any;
	booking?: any;
	params?: any;
	location?: any;
	resetBookingStore?: (...args: any[]) => any;
	fetchItineraryDetails?: (...args: any[]) => any;
	setBookingStage?: (...args: any[]) => any;
	verifyMicroauth?: (...args: any[]) => any;
	changeMicroauthStatus?: (...args: any[]) => any;
};

type State = any;

class MicroauthPage extends React.Component<Props, State> {
	static getDerivedStateFromProps(props: any, state: any) {
		const { booking } = props;
		if (!state.microauthFailed && booking) {
			const { remainingAttempts } = getMicroauthDetails(booking);
			return {
				microauthFailed: !remainingAttempts,
			};
		}
		return null;
	}

	state = {
		microauthAmount: '',
		isVerifying: false,
		microauthFailed: false,
		storeHasData: false,
	};

	componentDidMount() {
		const {
			booking,
			params: { lang, piid },
			fetchItineraryDetails,
			setBookingStage,
		} = this.props;
		if (booking && getBookingStage(booking)) {
			const { id } = booking;
			changeStageToMicroauth(id, setBookingStage);
			this.checkMicroauthStatus();
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			fetchItineraryDetails({
				lang,
				piid,
				callback: this.onBookingStoreHydration,
			});
		}
	}

	componentDidUpdate(prevProps: Props) {
		const {
			booking,
			params: { lang, piid },
			changeMicroauthStatus,
		} = this.props;

		if (!booking) {
			return;
		}

		const { microauthFailed, microauthAmount } = this.state;
		const { id } = booking;
		const microauthVerificationStatus =
			getMicroauthVerificationStatus(booking);

		this.checkMicroauthStatus();

		if (
			microauthVerificationStatus &&
			!microauthFailed &&
			prevProps.booking
		) {
			const {
				id: microauthTransactionId,
				status,
				remainingAttempts,
			} = getMicroauthDetails(booking);
			const { remainingAttempts: prevRemainingAttempts } =
				getMicroauthDetails(prevProps.booking);
			const { success, msg } = microauthVerificationStatus;
			if (success && msg) {
				if (status !== MICROAUTH_STATUS.VERIFIED) {
					notify.show(msg, 'success', 3000);
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					changeMicroauthStatus({
						id,
						status: MICROAUTH_STATUS.VERIFIED,
					});
					sendMicroauthEvent({
						booking,
						eventName: MICROAUTH_EVENT.SUCCEEDED,
						microauthId: microauthTransactionId,
						amountEntered: microauthAmount,
					});
				}
				bookingFlowPush({
					lang,
					stage: BOOKING_FLOW_STAGE.CONFIRMATION,
					key: piid,
					trackConversion: true,
				});
			} else if (
				!success &&
				msg &&
				prevRemainingAttempts !== remainingAttempts
			) {
				notify.show(
					strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.FAIL,
					'error',
					3000,
				);
				warn(msg);
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.FAILED,
					microauthId: microauthTransactionId,
					amountEntered: microauthAmount,
				});
				this.setState({ isVerifying: false });
			}
		}
	}

	onBookingStoreHydration = () => {
		const {
			product,
			booking,
			pricing,
			params,
			location,
			resetBookingStore,
			setBookingStage,
		} = this.props;
		const { bookingResponse } = booking;
		const { pricePayableClientCurrencyCode } = bookingResponse;
		setBookingFlowVariablesInDataLayer(
			product,
			pricing,
			pricePayableClientCurrencyCode,
		);
		handleBookingStage({
			booking,
			pricing,
			params,
			location,
			resetStore: resetBookingStore,
			setStage: setBookingStage,
		});
	};

	onChange = (amount: any) => {
		this.setState({ microauthAmount: amount });
	};

	onTextFieldFocus = (e: any) => {
		this.tryAutoScrollToView(e);
	};

	onVerificationError = (err: any) => {
		notify.show('Please try again in some time', 'error', 3000);
		error(err);
		this.setState({ isVerifying: false });
	};

	checkMicroauthStatus = () => {
		const { pricing, params, booking, setBookingStage } = this.props;
		const { storeHasData } = this.state;
		const { id, stage } = booking;
		const { lang, piid } = params;
		const { id: microauthTransactionId, status } =
			getMicroauthDetails(booking);
		if (
			!storeHasData &&
			stage === BOOKING_FLOW_STAGE.MICROAUTH &&
			(microauthTransactionId || status === MICROAUTH_STATUS.FAILED)
		) {
			if (status === MICROAUTH_STATUS.VERIFIED) {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				setBookingStage({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
				bookingFlowReplace({
					lang,
					stage,
					key: piid,
				});
			} else if (status === MICROAUTH_STATUS.INVALID) {
				resetBookingFlow({ id, lang, pricing });
			} else if (status === MICROAUTH_STATUS.FAILED) {
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.INITIATED,
					microauthId: microauthTransactionId,
				});
				this.setState({ microauthFailed: true, storeHasData: true });
			} else if (status === MICROAUTH_STATUS.PENDING) {
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.INITIATED,
					microauthId: microauthTransactionId,
				});
				this.setState({ storeHasData: true });
			}
		}
	};

	tryAutoScrollToView = (e: any) => {
		smoothScroll(
			e.target.parentElement.parentElement,
			500,
			null,
			window,
			false,
			getMobileHeaderHeight() + 130,
		);
	};

	handleBlur = (amount: any) => {
		const { booking } = this.props;
		const { scale } = getMicroauthDetails(booking);
		if (amount && isValidAmount(amount)) {
			this.setState({
				microauthAmount: parseValidatedAmount(amount, scale),
			});
		}
	};

	handleVerifyClick = () => {
		const { booking, verifyMicroauth } = this.props;
		const { microauthAmount, isVerifying } = this.state;
		const {
			id,
			bookingResponse: { pricePayableClientCurrencyAmount },
		} = booking;
		const pricePayable =
			getPricePayable(getBreakupObject(booking)) ||
			pricePayableClientCurrencyAmount;
		const microauthDetails = getMicroauthDetails(booking);
		const { id: microauthTransactionId, scale } = microauthDetails;
		if (!isVerifying) {
			if (
				isParsedAmountValid(microauthAmount, scale) &&
				microauthAmount !== parseValidatedAmount(pricePayable, scale)
			) {
				this.setState({ isVerifying: true });
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.ATTEMPTED,
					microauthId: microauthTransactionId,
					amountEntered: microauthAmount,
				});
				initiateVerification(
					id,
					microauthAmount,
					verifyMicroauth,
					this.onVerificationError,
					microauthDetails,
				);
			} else {
				shakeInputFieldWrapper();
				notify.show(
					strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.INVALID,
					'error',
					2000,
				);
			}
		}
	};

	render() {
		const { microauthAmount, isVerifying, microauthFailed, storeHasData } =
			this.state;

		if (!storeHasData) {
			return <PageLoader />;
		}

		const { booking } = this.props;
		const { bookingId } = booking;
		const microauthDetails = getMicroauthDetails(booking);
		const {
			id: microauthTransactionId,
			maxAttempts,
			remainingAttempts,
		} = microauthDetails;

		return (
			<MicroauthPageContainer>
				<div className='microauth-page-body'>
					<div className='microauth-wrapper'>
						<div className='microauth-section details-section top-section'>
							<div className='section-heading'>
								<LSpan>{strings.BOOKING_ID}&nbsp;</LSpan>
								<span>{bookingId}</span>
							</div>
						</div>
						<div className='microauth-section primary-section'>
							<div className='section-heading primary-heading'>
								<AlertIconSvg />
								<LH2>
									{
										strings.MICROAUTH_PAGE.VERIFY_OWNERSHIP
											.HEADING
									}
								</LH2>
							</div>
							<div className='section-text'>
								<LSpan>
									{
										strings.MICROAUTH_PAGE.VERIFY_OWNERSHIP
											.TEXT
									}
								</LSpan>

								<Conditional if={!microauthFailed}>
									<LSpan>
										{
											strings.MICROAUTH_PAGE
												.VERIFY_OWNERSHIP.CHARGE_TEXT
										}
									</LSpan>
								</Conditional>
							</div>
							<div
								className='microauth-tooltip'
								onClick={scrollToInfoSection}
							>
								<LSpan>
									{strings.MICROAUTH_PAGE.WHATS_THIS.HEADING}
								</LSpan>
							</div>
						</div>
						<MicroauthVerification
							microauthFailed={microauthFailed}
							microauthAmount={microauthAmount}
							microauthDetails={microauthDetails}
							maxAttempts={maxAttempts}
							remainingAttempts={remainingAttempts}
							isVerifying={isVerifying}
							onTextFieldFocus={this.onTextFieldFocus}
							handleBlur={this.handleBlur}
							handleVerifyClick={this.handleVerifyClick}
							onChange={this.onChange}
							autoFocus={false}
						/>

						<Conditional
							if={microauthFailed && !microauthTransactionId}
						>
							<div className='microauth-section'>
								<div className='section-heading'>
									<LH3>
										{
											strings.MICROAUTH_PAGE.VERIFY_EMAIL
												.HEADING.FAIL
										}
									</LH3>
								</div>
								<div className='section-text'>
									<LSpan>
										{
											strings.MICROAUTH_PAGE.VERIFY_EMAIL
												.FAIL_TEXT
										}
									</LSpan>
								</div>
							</div>
						</Conditional>
						<div className='microauth-section info-section'>
							<div className='section-heading'>
								<LH2>
									{strings.MICROAUTH_PAGE.WHATS_THIS.HEADING}
								</LH2>
							</div>
							<div className='section-text'>
								<LSpan>
									{strings.MICROAUTH_PAGE.WHATS_THIS.TEXT}
								</LSpan>
							</div>
						</div>
						<div className='microauth-section'>
							<div className='section-heading'>
								<LH2>
									{strings.MICROAUTH_PAGE.MONEY.HEADING}
								</LH2>
							</div>
							<div className='section-text'>
								<LSpan>
									{strings.MICROAUTH_PAGE.MONEY.TEXT}
								</LSpan>
							</div>
						</div>

						<Conditional if={!microauthFailed}>
							<div className='microauth-section'>
								<div className='section-heading'>
									<LH2>
										{
											strings.MICROAUTH_PAGE.FIND_CHARGE
												.HEADING
										}
									</LH2>
								</div>
								<div className='section-text'>
									<LSpan>
										{
											strings.MICROAUTH_PAGE.FIND_CHARGE
												.TEXT
										}
									</LSpan>
								</div>
							</div>
						</Conditional>
					</div>
				</div>
			</MicroauthPageContainer>
		);
	}
}

const MicroauthScreen = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(MicroauthPage),
);

export default MicroauthScreen;
