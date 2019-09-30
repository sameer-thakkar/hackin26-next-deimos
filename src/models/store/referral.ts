import { Map, Record } from 'immutable';
import { ReferralInformation } from '../referral';

export class ReferralStore extends Record({
	byToken: null,
	status: null,
}) {
	public byToken: Map<string, ReferralInformation>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
