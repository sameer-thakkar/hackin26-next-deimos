import React from 'react';

import { Box, Text as EeveeText } from '@headout/eevee';

import Image from 'Components/common/image';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { EMAIL_SENT_BANNER } from 'Constants/constants';

import { loginEmailSentStyles } from './style';

type Props = {
	email: string;
};

const LoginEmailSent = ({ email }: Props) => {
	const intl = useIntlAdapter();
	const classes = loginEmailSentStyles();

	return (
		<Box as='div' className={classes.container}>
			<Box as='div' className={classes.imageContainer}>
				<Image
					src={EMAIL_SENT_BANNER}
					alt='Sign in link shared via email'
					width={322}
					height={180}
					fit='cover'
				/>
			</Box>
			<EeveeText className={classes.title}>
				{intl.t('EMAIL_LOGIN.CHECK_MESSAGE')}
			</EeveeText>
			<EeveeText className={classes.subtitle}>
				{intl.formatMessage('EMAIL_LOGIN.INSTRUCTIONS_MESSAGE', email)}
			</EeveeText>
		</Box>
	);
};

export default LoginEmailSent;
