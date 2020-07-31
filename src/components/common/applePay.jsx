import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import EnvUtils from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';

if (!EnvUtils.isServer()) {
	if (PlatformUtils.isDesktop()) {
		require('Less/desktop/apple-pay.less');
	} else {
		require('Less/mobile/apple-pay.less');
	}
}

const ApplePayElements = props => {
	const { isApplePayAvailable, onApplePayClick } = props;
	if (!isApplePayAvailable) return null;
	return (
		<div className='apple-pay-wrapper'>
			<button id='apple-pay-button' onClick={() => onApplePayClick()} />
			<div className='payment-option-separator'>
				<span>OR</span>
			</div>
		</div>
	);
};

ApplePayElements.propTypes = {
	isApplePayAvailable: PropTypes.bool.isRequired,
	onApplePayClick: PropTypes.func.isRequired,
};

const mapStateToProps = state => ({
	isApplePayAvailable: state.getIn(['applePayStore', 'isAvailable']),
});

const ApplePay = connect(mapStateToProps)(ApplePayElements);

ApplePay.propTypes = {
	onApplePayClick: PropTypes.func.isRequired,
};

export default ApplePay;
