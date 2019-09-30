import { List, Map, Record } from 'immutable';
import Review from '../review';

export class ReviewStore extends Record({
	byTgIdAndFilter: null,
	byCategoryId: null,
	status: null,
}) {
	public byTgIdAndFilter: Map<string, List<Review>>;
	public byCategoryId: Map<string, List<Review>>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
