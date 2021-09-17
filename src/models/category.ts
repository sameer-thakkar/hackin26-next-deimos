import { List, Record } from 'immutable';

export class Category extends Record({
	categoryId: Number,
	displayName: '',
	heading: '',
	id: Number,
	imageUrl: '',
	metaTitle: '',
	metaDescription: '',
	name: '',
	rank: Number,
	tags: null,
	urlSlugs: null,
}) {
	public categoryId?: number;
	public displayName: string;
	public heading: string;
	public id: number;
	public imageUrl: string;
	public metaTitle: string;
	public metaDescription: string;
	public name: string;
	public rank: number;
	public tags: List<string>;
	public urlSlugs: Map<string, string>;
}
