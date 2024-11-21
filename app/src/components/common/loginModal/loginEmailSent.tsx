'use client';

import React from 'react';
import { formatString } from 'app/src/utils/strings';
import { useAtomValue } from 'jotai';

import { css } from '@headout/pixie/css';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { EmailSentSvg } from 'Assets/svg/alert/EmailSentSvg';

import { dictionaryAtom } from 'State/atoms/dictionary';

type Props = {
	email?: string;
};

const SvgStyles = css({
	width: '[2rem]',
	marginBottom: 'space.2',
});

const LoginEmailSent = ({ email }: Props) => {
	const dictionary = useAtomValue(dictionaryAtom);

	return (
		<div>
			<div className={SvgStyles}>
				<EmailSentSvg />
			</div>
			<LH2 className='login-modal-title'>
				{dictionary.EMAIL_LOGIN.CHECK}
			</LH2>
			<LP>{formatString(dictionary.EMAIL_LOGIN.INSTRUCTIONS, email)}</LP>
		</div>
	);
};
export default LoginEmailSent;
