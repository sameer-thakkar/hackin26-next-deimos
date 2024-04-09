import React from 'react';

import Logo from 'Containers/common/logo';

import HelpSection from 'Components/common/helpSection/helpSection';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

import { strings } from 'Constants/strings';

import { CancelledVoucherContainer } from './styles';

export default function CancelledVoucher({ language }: any) {
	return (
		<CancelledVoucherContainer>
			<div
				className='voucher-logo-container'
				data-testid='qaid-voucher-logo-container'
			>
				{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
				<Logo clickUrl={'/'} />
			</div>
			<LH2
				className='voucher-cancel-heading'
				data-testid='qaid-voucher-cancel-heading'
			>
				{strings.VOUCHER.CANCEL_RESERVATION_PENDING}
			</LH2>
			<HelpSection
				className='voucher-cancel-content'
				language={language}
			/>
		</CancelledVoucherContainer>
	);
}
