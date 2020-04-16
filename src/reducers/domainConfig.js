import DomainConfig from 'Models/domainConfig';
import { fromJS } from 'immutable';
import { ActionTypes } from 'Actions/actions';

const defaultState = new DomainConfig();

export const domainConfig = (state = defaultState, action) => {
	switch (action.type) {
		case ActionTypes.SET_DOMAIN_CONFIG: {
			return new DomainConfig(fromJS(action.payload));
		}
		default:
			return state;
	}
};
