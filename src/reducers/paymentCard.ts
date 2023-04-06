import { customMergeDeep } from 'Utils/gen';
import { checkFullName } from 'Utils/validationUtils';

import { ActionTypes } from 'Actions/actions';

export const paymentCard = (
	state = {
		addressCity: '',
		addressCountry: '',
		addressLine1: '',
		addressLine2: '',
		addressState: '',
		addressZip: '',
		cardHolderName: '',
		cardNumber: '',
		cvv: '',
		month: '',
		year: '',
	},
	action: any,
) => {
	switch (action.type) {
		case ActionTypes.SET_USER_NAME_COMPLETE: {
			const { userName } = action;
			const { cardHolderName } = state;
			if (userName && checkFullName(userName) && !cardHolderName) {
				return {
					...state,
					cardHolderName: userName,
				};
			}
			return state;
		}
		case ActionTypes.SET_CARD_HOLDER_NAME: {
			const { cardHolderName } = action;
			return {
				...state,
				cardHolderName: cardHolderName,
			};
		}
		case ActionTypes.SET_CARD_NUMBER: {
			const { cardNumber } = action;
			return {
				...state,
				cardNumber: cardNumber,
			};
		}
		case ActionTypes.SET_CARD_MONTH_EXPIRY: {
			const { month } = action;
			return {
				...state,
				month: month,
			};
		}
		case ActionTypes.SET_CARD_YEAR_EXPIRY: {
			const { year } = action;
			return {
				...state,
				year: year,
			};
		}
		case ActionTypes.SET_CARD_CVV: {
			const { cvv } = action;
			return {
				...state,
				cvv: cvv,
			};
		}
		case ActionTypes.SET_CARD_ADDRESS: {
			const { key, val } = action;
			return {
				...state,
				[key]: val,
			};
		}
		case ActionTypes.SET_CARD_DETAILS: {
			const { paymentCardDetails } = action;
			return customMergeDeep(state, paymentCardDetails);
		}
		default:
			return state;
	}
};
