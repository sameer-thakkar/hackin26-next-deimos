import { Map, Record } from 'immutable';
import SuperCategory from '../superCategory';

export class SuperCategoryStore extends Record({
	idsByCityCode: null, // cityCode -> list
	mapByCityCode: null, // cityCode -> (id|tag) -> SuperCategory
	statusByCityCode: null,
	tagsByCityCode: null, // cityCode -> list
}) {
	public idsByCityCode: Map<string, any>; // cityCode -> list
	public tagsByCityCode: Map<string, any>; // cityCode -> list
	public mapByCityCode: Map<string, Map<string, SuperCategory>>; // cityCode -> (id|tag) -> SuperCategory
	public statusByCityCode: Map<string, any>;

	constructor(props) {
		super(props);
	}
}
