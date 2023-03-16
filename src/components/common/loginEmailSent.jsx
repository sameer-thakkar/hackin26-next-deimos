import React from 'react';
import PropTypes from 'prop-types';
import LH2 from './localizedTags/localizedHeading2';
import LP from './localizedTags/localizedParagraph';
import { strings } from 'Constants/strings';

import { EmailSentSvg } from 'Assets/svg/alert/EmailSentSvg';

const LoginEmailSent = ({ email }) => (
	<div className='email-sent-wrapper'>
		<EmailSentSvg />
		<LH2>{strings.EMAIL_LOGIN.CHECK}</LH2>
		<LP>{strings.formatString(strings.EMAIL_LOGIN.INSTRUCTIONS, email)}</LP>
	</div>
);

LoginEmailSent.propTypes = {
	email: PropTypes.string,
};

export default LoginEmailSent;
