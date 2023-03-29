import React from 'react';

import Logo from 'Containers/common/logo';

import HelpSection from 'Components/common/helpSection/helpSection';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

import { strings } from 'Constants/strings';

import { CancelledVoucherContainer } from './styles';

export default function CancelledVoucher({ language }) {
	return (
		<CancelledVoucherContainer>
			<div className='voucher-logo-container'>
				<Logo clickUrl={'/'} />
			</div>
			<LH2 className='voucher-cancel-heading'>
				{strings.VOUCHER.CANCEL_RESERVATION_PENDING}
			</LH2>
			<HelpSection
				className='voucher-cancel-content'
				language={language}
			/>
		</CancelledVoucherContainer>
	);
}
