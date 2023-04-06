import React from 'react';

import { EmailSentSvg } from 'Assets/svg/alert/EmailSentSvg';

import { strings } from 'Constants/strings';

import LH2 from './localizedTags/localizedHeading2';
import LP from './localizedTags/localizedParagraph';

type Props = {
    email?: string;
};

const LoginEmailSent = ({ email }: Props) => (
	<div className='email-sent-wrapper'>
		<EmailSentSvg />
		<LH2>{strings.EMAIL_LOGIN.CHECK}</LH2>
		<LP>{strings.formatString(strings.EMAIL_LOGIN.INSTRUCTIONS, email)}</LP>
	</div>
);

export default LoginEmailSent;
