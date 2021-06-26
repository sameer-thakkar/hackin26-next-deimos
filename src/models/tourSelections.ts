import { Record } from 'immutable';

class TourSelections extends Record(
	{
		selectedTourDate: null,
		selectedTourTime: null,
	},
	'TourSelections',
) {
	public selectedTourDate: string;
	public selectedTourTime: string;
}

export default TourSelections;
