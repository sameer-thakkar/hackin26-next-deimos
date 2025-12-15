/* eslint-disable @next/next/no-img-element */
import React from 'react';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { strings } from 'Constants/strings';

import { NewLH2 } from '../localizedTags/localizedHeading2';
import { NewLH4 } from '../localizedTags/localizedHeading4';
import TicketSection from '../ticketSection/ticketSection';

import { StyleWrapper } from './style';

const DisneyVoucherDetails = ({
	bookingPurchaseDate,
	hideProtectedTicket,
	hideUntilProtectedTicket,
	ticket,
	isEligibleForPayNow,
}: any) => (
	<StyleWrapper>
		<NewLH2
			testId='qaid-disclaimer-heading'
			textStyle='heading.medium'
			color='semantic.text.grey.1'
		>
			{strings.VOUCHER.DISCLAIMER_HEADING}
		</NewLH2>
		<p
			className='disclaimer-paragraph'
			data-testid='qaid-disclaimer-paragraph'
		>
			{strings.VOUCHER.DISCLAIMER_PARAGRAPH}
		</p>

		<Conditional if={bookingPurchaseDate}>
			<NewLH4
				color='semantics.text.grey.3'
				textStyle={'ui.label.small'}
				className={css({ fontSize: '12px' })}
				testId='qaid-purchase-date-heading'
			>
				{strings.VOUCHER.PURCHASE_DATE}
			</NewLH4>
			<p className='date' data-testid='qaid-purchase-date'>
				{bookingPurchaseDate}
			</p>
		</Conditional>
		<div className='ticket-container' data-testid='qaid-ticket-container'>
			<TicketSection
				hideProtectedTicket={hideProtectedTicket}
				hideUntilProtectedTicket={hideUntilProtectedTicket}
				ticketType={ticket}
				multipleTickets={false}
				isDummy={false}
				doesTicketRequireUnlocking={false}
				isDisneyVoucher={true}
				isEligibleForPayNow={isEligibleForPayNow}
			/>
		</div>
	</StyleWrapper>
);

export default DisneyVoucherDetails;
