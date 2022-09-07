import { ActionTypes } from 'Actions/actions';
import { TCheckoutMetadataActionTypes } from 'ReduxTypes/checkoutMetadata';

export const requestCheckoutMetadata = ({
	id,
}): TCheckoutMetadataActionTypes => ({
	type: ActionTypes.REQUEST_CHECKOUT_METADATA,
	payload: { id },
});

export const receiveCheckoutMetadata = ({
	id,
	payload,
}): TCheckoutMetadataActionTypes => ({
	type: ActionTypes.RECEIVE_CHECKOUT_METADATA,
	payload: { id, checkoutMetadata: payload },
});
