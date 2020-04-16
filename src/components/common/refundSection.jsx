import React from 'react';
import PropTypes from 'prop-types';
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import { strings } from 'Constants/strings';
import {
	LOCAL_STORE_CREDIT_REFUND_KEYS,
	REFUND_STATE,
} from 'Constants/constants';
import RefundButton from 'Components/common/refundButton';
import LocalStore from 'Utils/localStoreUtils';

class RefundSection extends React.Component {
	state = {
		refundState: REFUND_STATE.INFO,
	};

	componentDidMount() {
		this.checkIfRefunded();
	}

	setRefundState = refundState => {
		this.setState({ refundState });
		if (refundState === REFUND_STATE.CONFIRMED) {
			LocalStore.write(LOCAL_STORE_CREDIT_REFUND_KEYS.REFUNDED, true);
		}
	};

	checkIfRefunded = () => {
		if (LocalStore.read(LOCAL_STORE_CREDIT_REFUND_KEYS.REFUNDED)) {
			this.setState({ refundState: REFUND_STATE.CONFIRMED });
		}
	};

	render() {
		const { requestRefund } = this.props;
		const { refundState } = this.state;
		let title = strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.INFO.TITLE;
		let desc = strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.INFO.DESC;
		switch (refundState) {
			case REFUND_STATE.PROMPT:
			case REFUND_STATE.PROCESSING:
				title =
					strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.PROMPT.TITLE;
				break;
			case REFUND_STATE.CONFIRMED:
				title =
					strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.CONFIRMED.TITLE;
				desc =
					strings.PROFILE_PAGE.CREDITS_SECTION.REFUND.CONFIRMED.DESC;
				break;
			default:
		}
		return (
			<div className='refund-section'>
				<LH2>{title}</LH2>
				<LP>{desc}</LP>
				<RefundButton
					refundState={refundState}
					setRefundState={this.setRefundState}
					requestRefund={requestRefund}
				/>
			</div>
		);
	}
}

RefundSection.propTypes = {
	requestRefund: PropTypes.func.isRequired,
};

export default RefundSection;
