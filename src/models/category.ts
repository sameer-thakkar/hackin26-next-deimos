import { List, Record } from 'immutable';

export class Category extends Record({
	canonicalUrl: null,
	cardImageUrl: null,
	childrenIds: List(),
	cityCode: null,
	displayName: null,
	hasSafetyDetails: false,
	heading: null,
	heroImageUrl: null,
	id: null,
	language: null,
	longFormDescription: null,
	metaDescription: null,
	name: null,
	noIndex: null,
	parentIds: List(),
	primaryParentId: null,
	subtext: null,
	super: null,
	supportedLanguages: List<string>([]),
	tags: null,
	title: null,
	urlSlug: null,
	urlSlugs: null,
}) {
	public id: string;
	public name: string;
	public displayName: string;
	public cityCode: string;
	public urlSlug: string;
	public heroImageUrl: string;
	public cardImageUrl: string;
	public title: string;
	public subtext?: string;
	public hasSafetyDetails: boolean;
	public longFormDescription?: string;
	public metaDescription?: string;
	public primaryParentId: string;
	public heading: string;
	public tags: List<string>;
	public parentIds: List<string>;
	public childrenIds: List<string>;
	public super: boolean;
	public noIndex: boolean;
	public canonicalUrl?: string;
	public language: string;
	public supportedLanguages: List<string>;
	public urlSlugs: Map<string, string>;

	constructor(props) {
		super(props);
	}
}

export class CategoryByCityCode extends Record({
	ids: null,
	superCategoryIds: null,
}) {
	public ids: List<string>;
	public superCategoryIds: List<string>;

	constructor(props) {
		super(props);
	}
}
