import { fromJS, Map } from 'immutable';
import { ReferralStore } from 'Models/store/referral';
import { ReferralInformation } from 'Models/referral';
import { referralActions } from 'Actions/referral';

const initialReferralStore = new ReferralStore({
	byToken: fromJS({}),
	status: fromJS({}),
});

export const referralStore = (state = initialReferralStore, action) => {
	switch (action.type) {
		case referralActions.REQUEST_REFERRAL_INFORMATION: {
			return state.setIn(
				['status', 'isFetching', 'referralInformation'],
				true,
			);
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

			const referralInfo = new ReferralInformation(
				fromJS({
					name,
					imageUrl,
					currencyCode: currency.code,
					localSymbol: currency.localSymbol,
					signupReferralCredits,
					bookingReferralCredits,
					currencyToCurrentUserCurrencyConversionRate,
				}),
			);
			if (currentUserCurrency) {
				referralInfo.set(
					'currentUserCurrencyCode',
					currentUserCurrency.code,
				);
			}

			return state
				.setIn(['byToken'], new Map().set(token, referralInfo))
				.setIn(['status', 'isFetching', 'referralInformation'], false);
		}
		case referralActions.REQUEST_REFERRAL_USAGE_INFORMATION: {
			return state.setIn(
				['status', 'isFetching', 'referralUsageInformation'],
				true,
			);
		}
		case referralActions.RECEIVE_REFERRAL_USAGE_INFORMATION: {
			return state.setIn(
				['status', 'isFetching', 'referralUsageInformation'],
				false,
			);
		}
		case referralActions.REMOVE_REFERRAL_USAGE_INFORMATION: {
			return state
				.setIn(['referralUsageInformation'], {})
				.setIn(
					['status', 'isFetching', 'referralUsageInformation'],
					undefined,
				);
		}
		default:
			return state;
	}
};
