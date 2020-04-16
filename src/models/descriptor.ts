import { Record } from 'immutable';

export class Descriptor extends Record({
	code: null,
	name: null,
}) {
	public code: string;
	public name: string;

	constructor(props) {
		super(props);
	}
}
