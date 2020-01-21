import React from 'react';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
import { getPhoneNumber, isAffiliate } from 'Utils/conciergeUtils';
import EmbedSvg from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const SupportCard = ({ currentCity, cookies }) => {
	const tourListPageSVG = require('../../../static/svg/product.svg');
	return (
		<div className='support-card-wrapper'>
			<div className='support-title'>
				<LSpan>{strings.PPSC_CONTACT_TITLE}</LSpan>
			</div>
			<div className='support-subtitle'>
				<LSpan>{strings.PPSC_CONTACT_DESC}</LSpan>
			</div>
			<div className='support-number-wrapper'>
				<EmbedSvg path={tourListPageSVG} symbolID='call' />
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
	cookies: PropTypes.instanceOf(Cookies).isRequired,
};

export default withCookies(SupportCard);
