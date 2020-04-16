import { ActionTypes } from 'Actions/actions';
import PaymentCard from 'Models/paymentCard';
import { checkFullName } from 'Utils/validationUtils';

export const paymentCard = (state = new PaymentCard(), action) => {
	switch (action.type) {
		case ActionTypes.SET_USER_NAME_COMPLETE: {
			const { userName } = action;
			const { cardHolderName } = state;
			if (userName && checkFullName(userName) && !cardHolderName) {
				return state.set('cardHolderName', userName);
			}
			return state;
		}
		case ActionTypes.SET_CARD_HOLDER_NAME: {
			const { cardHolderName } = action;
			return state.set('cardHolderName', cardHolderName);
		}
		case ActionTypes.SET_CARD_NUMBER: {
			const { cardNumber } = action;
			return state.set('cardNumber', cardNumber);
		}
		case ActionTypes.SET_CARD_MONTH_EXPIRY: {
			const { month } = action;
			return state.set('month', month);
		}
		case ActionTypes.SET_CARD_YEAR_EXPIRY: {
			const { year } = action;
			return state.set('year', year);
		}
		case ActionTypes.SET_CARD_CVV: {
			const { cvv } = action;
			return state.set('cvv', cvv);
		}
		case ActionTypes.SET_CARD_ADDRESS: {
			const { key, val } = action;
			return state.set(key, val);
		}
		case ActionTypes.SET_CARD_DETAILS: {
			const { paymentCardDetails } = action;
			return state.mergeDeep(paymentCardDetails);
		}
		default:
			return state;
	}
};
