import { Record } from 'immutable';

class SelectionListItem extends Record(
	{
		selectionCode: null,
		selectionText: '',
	},
	'SelectionListItem',
) {
	public selectionCode: string;
	public selectionText: string;
}

export default SelectionListItem;
