import { List, Record } from 'immutable';

class PersonProfile extends Record({
	people: null,
	prices: List<number>([]),
	type: null,
}) {
	public people: number;
	public type: string;
	public prices: List<number>;
}

export default PersonProfile;
