import { List, Map, Record } from 'immutable';

export class WishlistById extends Record({
	createdAt: null,
	title: null,
	tourGroupIds: null,
	userId: null,
}) {
	public userId: string;
	public title: string;
	public createdAt: string;
	public tourGroupIds: List<string>;

	constructor(props) {
		super(props);
	}
}

export class WishlistByUserId extends Record({
	ids: null,
}) {
	public ids: List<string>;

	constructor(props) {
		super(props);
	}
}

export class WishlistForModal extends Record({
	open: null,
	targetProductId: null,
}) {
	public open: boolean;
	public targetProductId?: number;

	constructor(props) {
		super(props);
	}
}

export class WishlistStore extends Record({
	byId: null,
	byUserId: null,
	forModal: null,
	status: null,
}) {
	public byId: Map<string, WishlistById>;
	public byUserId: Map<string, WishlistByUserId>;
	public forModal: WishlistForModal;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
