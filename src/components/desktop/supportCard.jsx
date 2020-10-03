import React from 'react';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { getPhoneNumber, isAffiliate } from 'Utils/conciergeUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { CallSvg } from 'Assets/svg/product';

const SupportCard = ({ currentCity, cookies }) => {
	return (
		<div className='support-card-wrapper'>
			<div className='support-title'>
				<LSpan>{strings.PPSC_CONTACT_TITLE}</LSpan>
			</div>
			<div className='support-subtitle'>
				<LSpan>{strings.PPSC_CONTACT_DESC}</LSpan>
			</div>
			<div className='support-number-wrapper'>
				<CallSvg />
				<div className='support-number'>
					<span>
						{isAffiliate(cookies)
							? getPhoneNumber(currentCity)
							: currentCity.get('phoneNumber')}
					</span>
				</div>
			</div>
		</div>
	);
};

SupportCard.propTypes = {
	currentCity: PropTypes.object.isRequired,
	cookies: PropTypes.object.isRequired,
};

export default withCookies(SupportCard);
