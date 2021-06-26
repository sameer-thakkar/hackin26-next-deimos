import React from 'react';
import PropTypes from 'prop-types';
import { getFirstName } from 'Utils/stringUtils';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';
import LoginWrapper from '../common/loginWrapper';
import { WalletColoredSvg } from 'Assets/svg/product';
import LP from 'Components/common/localizedTags/localizedParagraph';

const CashbackEligible = ({ user, cashbackAsString }) => {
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
								getFirstName(user.get('name')),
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
						position='tc'
						tooltipType='cashback'
					/>
				</div>
			)}
		</div>
	);
};

CashbackEligible.propTypes = {
	cashbackAsString: PropTypes.string.isRequired,
	user: PropTypes.object,
};

export default CashbackEligible;
