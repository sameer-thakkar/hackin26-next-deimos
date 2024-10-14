import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';

type RecaptchaResponse = {
	riskAnalysis: {
		reasons: Array<string>;
		score: number;
		extendedVerdictReasons: Array<string>;
	};
	tokenProperties: {
		invalidReason: '(ENUM)';
		valid: boolean;
	};
};

export const recaptchaValidateUser = () => {
	return new Promise<RecaptchaResponse['riskAnalysis']>((resolve, reject) => {
		(window as any).grecaptcha?.enterprise.ready(async () => {
			const timeoutId = setTimeout(
				() => reject('Recaptcha Timeout'),
				15000,
			);
			const token = await (window as any).grecaptcha?.enterprise.execute(
				process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
				{ action: 'checkout' },
			);
			const response = await fetch(
				`/feapi/recaptcha-verify/?token=${token}`,
			);
			clearTimeout(timeoutId);
			const data: RecaptchaResponse = await response.json();
			const { riskAnalysis } = data ?? {};
			const { score, reasons, extendedVerdictReasons } =
				riskAnalysis ?? {};
			sendVariableToDataLayer({
				'reCAPTCHA Risk Score': score,
			});
			trackEvent({
				event: 'reCaptcha Verification Attempted',
				'reCaptcha Score': score,
				'reCaptcha Reasons': (reasons || []).join(','),
				'reCaptcha Extended Reasons': (
					extendedVerdictReasons || []
				).join(','),
			});
			resolve(riskAnalysis);
		});
	});
};

export const isRecaptchaEnabledTGID = (_tgid: number) => false;
// [10592, 12422, 24770, 11740, 10477, 10593, 7442].includes(+tgid);
