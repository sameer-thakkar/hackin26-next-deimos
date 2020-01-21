import { List, Map, Record } from 'immutable';
import { Category, CategoryByCityCode } from '../category';

export class CategoryMap extends Record({
	productIds: null,
}) {
	public productIds: Map<string, List<number>>;

	constructor(props) {
		super(props);
	}
}

export class CategoryStore extends Record({
	byCityCode: null,
	byId: null,
	categoryMap: null,
	status: null,
}) {
	public byId: Map<string, Category>;
	public byCityCode: Map<string, CategoryByCityCode>;
	public categoryMap: Map<string, CategoryMap>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
