import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from 'Components/core/common/embedSVG';
import AlertSvg from 'Static/svg/alert.svg';
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import { strings } from 'Constants/strings';

const LoginEmailSent = ({ email }) => (
	<div className='email-sent-wrapper'>
		<EmbedSVG path={AlertSvg} symbolID='email-sent' />
		<LH2>{strings.EMAIL_LOGIN.CHECK}</LH2>
		<LP>{strings.formatString(strings.EMAIL_LOGIN.INSTRUCTIONS, email)}</LP>
	</div>
);

LoginEmailSent.propTypes = {
	email: PropTypes.string.isRequired,
};

export default LoginEmailSent;
