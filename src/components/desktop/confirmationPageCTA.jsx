import React from 'react';
import PropTypes from 'prop-types';

import { CallSvg, ChatSvg, EmailSvg } from 'Assets/svg/confirmationPageCta';

import { openChat } from 'Utils/chatUtils';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

const ConfirmationPageCTA = ({ phoneNumber, email }) => {
	return (
		<div className='confirmation-page-cta'>
			<div className='chat' onClick={openChat}>
				<ChatSvg />
				<LSpan>{strings.CMN_CONTACT.chat}</LSpan>
			</div>
			<a
				href={`mailto:${email || 'support@headout.com'}`}
				className='email'
			>
				<EmailSvg />
				<LSpan>{strings.CMN_CONTACT.email}</LSpan>
			</a>
			<div className='call'>
				<CallSvg />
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
