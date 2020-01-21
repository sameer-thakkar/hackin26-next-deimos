import { Map, Record } from 'immutable';
import Product from '../product';
import ProductCard from '../productCard';

export class ProductStore extends Record({
	byCardId: null,
	byId: null,
	status: null,
}) {
	public byId: Map<string, Product>;
	public byCardId: Map<string, ProductCard>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
