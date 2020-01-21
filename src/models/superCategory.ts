import { List, Record } from 'immutable';

class SubCategory extends Record({
	clickUrl: null,
	desc: null,
	displayName: null,
	imageUrl: null,
}) {
	public displayName: string;
	public imageUrl: string;
	public clickUrl: string;
	public desc?: string;

	constructor(props) {
		super(props);
	}
}

class SuperCategory extends Record({
	BANNER_DESCRIPTION: null,
	BANNER_HEADING: null,
	BANNER_IMAGE_URL: null,
	BESTSELLER_URL: null,
	CITY_CODE: null,
	CITY_NAME: null,
	DESC_HEADING: null,
	DESC_TEXT: null,
	ID: null,
	META_DESCRIPTION: null,
	NAME: null,
	PARAMS: null,
	SUB_CATEGORIES: null,
	TAG_LIST: null,
	TITLE: null,
}) {
	public ID: string;
	public CITY_CODE: string;
	public CITY_NAME: string;
	public NAME: string;
	public TAG_LIST: List<string>;
	public TITLE: string;
	public PARAMS: string;
	public BANNER_IMAGE_URL: string;
	public BANNER_HEADING: string;
	public BANNER_DESCRIPTION: string;
	public META_DESCRIPTION: string;
	public DESC_HEADING?: string;
	public DESC_TEXT?: string;
	public BESTSELLER_URL: string;
	public SUB_CATEGORIES: List<SubCategory>;

	constructor(props) {
		super(props);
	}
}

export default SuperCategory;
