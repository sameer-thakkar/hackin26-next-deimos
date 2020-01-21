import React from 'react';
import PropTypes from 'prop-types';
import StringUtils from 'Utils/stringUtils';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import LoginWrapper from 'Components/common/loginWrapper';

const CashbackEligible = ({ user, cashbackAsString }) => {
	const productSvg = require('../../../static/svg/product.svg');
	const cashbackText = strings.formatString(
		strings.CNF_CASHBACK_ELIGIBLE,
		cashbackAsString,
	);
	const loginPromptSection = (
		<div>
			<LSpan>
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
				<EmbedSvg path={productSvg} symbolID='wallet-colored' />
			</div>
			{user ? (
				<div className='cashback-details-wrapper'>
					<div className='cashback-congrats-text'>
						<LSpan>
							{strings.formatString(
								strings.CNF_CASHBACK_CONGRATS,
								StringUtils.getFirstName(user.get('name')),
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
