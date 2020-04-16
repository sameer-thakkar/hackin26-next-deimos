import { List, Record } from 'immutable';

class Person extends Record({
	ageFrom: null,
	ageTo: null,
	price: null,
	type: null,
}) {
	public type: string;
	public price: number;
	public ageFrom: object;
	public ageTo?: number;

	constructor(props) {
		super(props);
	}
}

class Group extends Record({
	people: null,
	price: null,
}) {
	public people: number;
	public price: number;

	constructor(props) {
		super(props);
	}
}

class PriceProfile extends Record({
	groups: null,
	hid: null,
	persons: null,
	type: null,
}) {
	public type: string;
	public hid: number;
	public persons: List<Person>;
	public groups: List<Group>;

	constructor(props) {
		super(props);
	}
}

export default PriceProfile;
