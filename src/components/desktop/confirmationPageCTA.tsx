import React from 'react';

import { CallSvg, ChatSvg, EmailSvg } from 'Assets/svg/confirmationPageCta';

import { openChat } from 'Utils/chatUtils';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    phoneNumber?: string;
    email?: string;
};

const ConfirmationPageCTA = ({ phoneNumber, email }: Props) => {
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

export default ConfirmationPageCTA;
