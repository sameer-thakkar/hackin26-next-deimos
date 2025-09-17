import React from 'react';

import { css } from '@headout/pixie/css';

import { EmailSentSvg } from 'Assets/svg/alert/EmailSentSvg';

import { strings } from 'Constants/strings';

import LH2 from './localizedTags/localizedHeading2';
import LP from './localizedTags/localizedParagraph';

type Props = {
	email?: string;
};

const SvgStyles = css({
	width: '[2rem]',
	marginBottom: 'space.2',
});

const LoginEmailSent = ({ email }: Props) => (
	<div>
		<div className={SvgStyles}>
			<EmailSentSvg />
		</div>
		<LH2 className='login-modal-title'>{strings.EMAIL_LOGIN.CHECK}</LH2>
		{/* @ts-ignore-next-line to be fixed by code owners */}
		<LP>{strings.formatString(strings.EMAIL_LOGIN.INSTRUCTIONS, email)}</LP>
	</div>
);
export default LoginEmailSent;
