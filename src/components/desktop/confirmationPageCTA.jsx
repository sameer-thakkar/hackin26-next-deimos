import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from '../core/common/embedSVG';
import { openChat } from 'Utils/chatUtils';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

const ConfirmationPageCTA = ({ phoneNumber, email }) => {
	const ctaSvg = require('../../../static/svg/confirmation-page-cta.svg');
	return (
		<div className='confirmation-page-cta'>
			<div className='chat' onClick={openChat}>
				<EmbedSVG path={ctaSvg} symbolID='chat' />
				<LSpan>{strings.CMN_CONTACT.chat}</LSpan>
			</div>
			<a
				href={`mailto:${email || 'support@headout.com'}`}
				className='email'
			>
				<EmbedSVG path={ctaSvg} symbolID='email' />
				<LSpan>{strings.CMN_CONTACT.email}</LSpan>
			</a>
			<div className='call'>
				<EmbedSVG path={ctaSvg} symbolID='call' />
				<LSpan>
					{strings.formatString(
						strings.CMN_CONTACT.call,
						phoneNumber,
					)}
				</LSpan>
			</div>
		</div>
	);
};

ConfirmationPageCTA.propTypes = {
	phoneNumber: PropTypes.string,
	email: PropTypes.string,
};

export default ConfirmationPageCTA;
