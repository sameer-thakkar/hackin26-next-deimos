import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { REFUND_STATE } from 'Constants/constants';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { notify } from 'Components/core/common/notify';
import LogUtils from 'Utils/logUtils';

const RefundButton = ({ refundState, setRefundState, requestRefund }) => {
	const onConfirmation = () => {
		requestRefund({
			onSuccess: () => {
				setRefundState(REFUND_STATE.CONFIRMED);
				notify.show(
					strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.CONFIRMED
						.BUTTON,
					'success',
					4000,
				);
			},
			onFailure: err => {
				if (err && err.code && err.code === 'CAL-1500') {
					setRefundState(REFUND_STATE.CONFIRMED);
					notify.show(
						strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.PROMPT
							.DUPLICATE_ERROR,
						'error',
						8000,
					);
					LogUtils.log(err.message);
				} else {
					setRefundState(REFUND_STATE.PROMPT);
					notify.showNetworkError(err);
					LogUtils.log(err);
				}
			},
		});
	};
	switch (refundState) {
		case REFUND_STATE.PROMPT:
			return (
				<div className='refund-button-wrapper'>
					<button
						className='refund-button confirm'
						onClick={() => {
							setRefundState(REFUND_STATE.PROCESSING);
							onConfirmation();
						}}
					>
						<LSpan>
							{
								strings.PROFILE_PAGE.CREDITS_SECTION.REFUND
									.PROMPT.CONFIRM_BUTTON
							}
						</LSpan>
					</button>
					<button
						className='refund-button cancel'
						onClick={() => setRefundState(REFUND_STATE.INFO)}
					>
						<LSpan>
							{
								strings.PROFILE_PAGE.CREDITS_SECTION.REFUND
									.PROMPT.CANCEL_BUTTON
							}
						</LSpan>
					</button>
				</div>
			);
		case REFUND_STATE.PROCESSING:
			return (
				<div className='refund-button-wrapper'>
					<div className='refund-button disabled'>
						<LSpan>{strings.CMN_PROCESSING}</LSpan>
					</div>
				</div>
			);
		case REFUND_STATE.CONFIRMED:
			return (
				<div className='refund-button-wrapper'>
					<div className='refund-button disabled'>
						<LSpan>
							{
								strings.PROFILE_PAGE.CREDITS_SECTION.REFUND
									.CONFIRMED.BUTTON
							}
						</LSpan>
					</div>
				</div>
			);
		default:
			return (
				<div className='refund-button-wrapper'>
					<button
						className='refund-button'
						onClick={() => setRefundState(REFUND_STATE.PROMPT)}
					>
						<LSpan>
							{
								strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.INFO
									.BUTTON
							}
						</LSpan>
					</button>
				</div>
			);
	}
};

RefundButton.propTypes = {
	refundState: PropTypes.string.isRequired,
	setRefundState: PropTypes.func.isRequired,
	requestRefund: PropTypes.func.isRequired,
};

export default RefundButton;
