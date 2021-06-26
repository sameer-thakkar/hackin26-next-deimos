import { List, Record } from 'immutable';

class PrimaryCollection extends Record({
	displayName: '',
	id: Number,
	imageUrl: '',
	name: '',
	tags: null,
}) {
	public id: number;
	public name: string;
	public displayName: string;
	public tags: List<string>;
	public imageUrl: string;

	constructor(props) {
		super(props);
	}
}

export default PrimaryCollection;
