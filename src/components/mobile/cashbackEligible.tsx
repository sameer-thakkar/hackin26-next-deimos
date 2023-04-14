import React from 'react';

import { WalletColoredSvg } from 'Assets/svg/product';

import { getFirstName } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';
import LoginWrapper from '../common/loginWrapper';
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';

type Props = {
	cashbackAsString?: string;
	user?: any;
};

const CashbackEligible = ({ user, cashbackAsString }: Props) => {
	const cashbackText = strings.formatString(
		strings.CNF_CASHBACK_ELIGIBLE,
		cashbackAsString,
	);
	const loginPromptSection = (
		<div>
			<LSpan className='block'>
				{strings.formatString(
					strings.BBC_LOGIN_INFO,
					cashbackAsString || '',
				)}
			</LSpan>
			<LoginWrapper user={user} />
		</div>
	);
	return (
		<div className='cashback-eligible-wrapper'>
			<div className='wallet-svg'>
				<WalletColoredSvg />
			</div>
			{user ? (
				<div className='cashback-details-wrapper'>
					<div className='cashback-congrats-text'>
						<LSpan>
							{strings.formatString(
								strings.CNF_CASHBACK_CONGRATS,
								getFirstName(user?.name),
							)}
						</LSpan>
					</div>
					<div className='cashback-eligible-text'>
						<LSpan>
							{strings.formatString(
								strings.CP_RECEIVE_CASHBACK,
								cashbackAsString,
							)}
						</LSpan>
					</div>
				</div>
			) : (
				<div className='cashback-info-section'>
					<BreakupItemTooltip
						text={cashbackText}
						tooltipHTML={loginPromptSection}
						// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
						position='tc'
						tooltipType='cashback'
					/>
				</div>
			)}
		</div>
	);
};

export default CashbackEligible;
