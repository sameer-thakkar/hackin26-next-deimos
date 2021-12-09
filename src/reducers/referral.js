import { referralActions } from 'Actions/referral';

const initialReferralStore = {
	byToken: {},
	status: {},
};

export const referralStore = (state = initialReferralStore, action) => {
	switch (action.type) {
		case referralActions.REQUEST_REFERRAL_INFORMATION: {
			return {
				...state,

				status: {
					...state['status'],

					isFetching: {
						...state['status']['isFetching'],
						referralInformation: true,
					},
				},
			};
		}
		case referralActions.RECEIVE_REFERRAL_INFORMATION: {
			const {
				token,
				name,
				imageUrl,
				currency,
				signupReferralCredits,
				bookingReferralCredits,
				currentUserCurrency,
				currencyToCurrentUserCurrencyConversionRate,
			} = action;

			let referralInfo = {
				name,
				imageUrl,
				currencyCode: currency.code,
				localSymbol: currency.localSymbol,
				signupReferralCredits,
				bookingReferralCredits,
				currencyToCurrentUserCurrencyConversionRate,
			};
			if (currentUserCurrency) {
				referralInfo = {
					...referralInfo,
					currentUserCurrencyCode: currentUserCurrency.code,
				};
			}

			return {
				...state,
				byToken: {
					...{},
					[token]: referralInfo,
				},
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						referralInformation: false,
					},
				},
			};
		}
		case referralActions.REQUEST_REFERRAL_USAGE_INFORMATION: {
			return {
				...state,

				status: {
					...state['status'],

					isFetching: {
						...state['status']['isFetching'],
						referralUsageInformation: true,
					},
				},
			};
		}
		case referralActions.RECEIVE_REFERRAL_USAGE_INFORMATION: {
			return {
				...state,

				status: {
					...state['status'],

					isFetching: {
						...state['status']['isFetching'],
						referralUsageInformation: false,
					},
				},
			};
		}
		case referralActions.REMOVE_REFERRAL_USAGE_INFORMATION: {
			return {
				...state,
				referralUsageInformation: {},
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						referralUsageInformation: undefined,
					},
				},
			};
		}
		default:
			return state;
	}
};
