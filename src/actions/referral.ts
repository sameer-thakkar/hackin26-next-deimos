export const referralActions = {
	REQUEST_REFERRAL_INFORMATION: 'REQUEST_REFERRAL_INFORMATION',
	RECEIVE_REFERRAL_INFORMATION: 'RECEIVE_REFERRAL_INFORMATION',
	REQUEST_REFERRAL_USAGE_INFORMATION: 'REQUEST_REFERRAL_USAGE_INFORMATION',
	RECEIVE_REFERRAL_USAGE_INFORMATION: 'RECEIVE_REFERRAL_USAGE_INFORMATION',
	REMOVE_REFERRAL_USAGE_INFORMATION: 'REMOVE_REFERRAL_USAGE_INFORMATION',
};

export const requestReferralInformation = () => ({
	type: referralActions.REQUEST_REFERRAL_INFORMATION,
});

export const receiveReferralInformation = ({
	token,
	name,
	imageUrl,
	signupReferralCredits,
	bookingReferralCredits,
	currency,
	currentUserCurrency,
	currencyToCurrentUserCurrencyConversionRate,
}: any) => ({
	token,
	name,
	imageUrl,
	signupReferralCredits,
	bookingReferralCredits,
	currency,
	currentUserCurrency,
	currencyToCurrentUserCurrencyConversionRate,
	type: referralActions.RECEIVE_REFERRAL_INFORMATION,
});

export const requestReferralUsageInformation = () => ({
	type: referralActions.REQUEST_REFERRAL_USAGE_INFORMATION,
});

export const receiveReferralUsageInformation = () => ({
	type: referralActions.RECEIVE_REFERRAL_USAGE_INFORMATION,
	receivedAt: Date.now(),
});

export const removeReferralUsageInformation = () => ({
	type: referralActions.REMOVE_REFERRAL_USAGE_INFORMATION,
});
