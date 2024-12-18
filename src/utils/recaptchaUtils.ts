import { LOG_CATEGORIES } from 'Constants/constants';

import { sendCoralogixLog } from './coralogix/log';

export const getRecaptchaToken = async (): Promise<string> => {
	return new Promise(resolve => {
		(window as any).grecaptcha?.enterprise.ready(async () => {
			try {
				const token = await (
					window as any
				).grecaptcha?.enterprise.execute(
					process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
					{ action: 'checkout' },
				);
				resolve(token);
			} catch (error) {
				sendCoralogixLog({
					title: `Error validating Captcha`,
					severity: 'WARNING',
					methodName: 'performRecaptchaValidation',
					category: LOG_CATEGORIES.CLIENT_EXCEPTION,
					metaData: error,
				});
			}
		});
	});
};

export const isRecaptchaEnabledTGID = (tgid: number) =>
	[10592, 12422, 24770, 11740, 10477, 10593, 7442, 10120, 21447].includes(
		+tgid,
	);
