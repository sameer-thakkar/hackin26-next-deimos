import React from 'react';

import type { CheckoutProps } from 'Components/common/paymentFields/interface';

import CheckoutFlowPaymentFields from './checkoutFlowPaymentFields';
import CheckoutFramesPaymentFields from './checkoutPaymentFields';

interface CheckoutPaymentFieldsWrapperProps extends CheckoutProps {
	useFlow?: boolean;
}

const CheckoutPaymentFieldsWrapper = ({
	useFlow = false,
	...props
}: CheckoutPaymentFieldsWrapperProps) => {
	if (useFlow) {
		return <CheckoutFlowPaymentFields {...props} />;
	}

	return <CheckoutFramesPaymentFields {...props} />;
};

export default CheckoutPaymentFieldsWrapper;
