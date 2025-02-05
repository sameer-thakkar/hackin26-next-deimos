import type { ActionTypes } from 'Actions/actions';

interface TRequestCheckoutMetadata {
	type: typeof ActionTypes.REQUEST_CHECKOUT_METADATA;
	payload: object;
}

interface TReceiveCheckoutMetadata {
	type: typeof ActionTypes.RECEIVE_CHECKOUT_METADATA;
	payload: object;
}

export type TCheckoutMetadataActionTypes =
	| TRequestCheckoutMetadata
	| TReceiveCheckoutMetadata;
