import { Record } from 'immutable';

class CollectionSearchResult extends Record(
	{
		cityCode: null,
		displayName: '',
		id: null,
		imageUrl: '',
		isHidden: null,
		name: null,
		tags: null,
	},
	'CollectionSearchResult',
) {
	public id: number;
	public name: string;
	public displayName: string;
	public imageUrl: string;
	public cityCode: string;
	public tags: string[];
	public isHidden: boolean;
}

export default CollectionSearchResult;
