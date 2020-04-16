import { Record } from 'immutable';
import PriceProfile from './priceProfile';

class Inventory extends Record({
	availability: null,
	discount: null,
	endTime: null,
	finalPriceProfile: null,
	inventoryId: null,
	originalPriceProfileId: null,
	originalStartTime: null,
	remaining: null,
	startDate: null,
	startTime: null,
	tourId: null,
}) {
	public tourId: number;
	public startDate: string;
	public originalStartTime: string;
	public startTime: string;
	public endTime: string;
	public originalPriceProfileId: number;
	public discount: number;
	public finalPriceProfile: PriceProfile;
	public remaining?: number;
	public availability: string;
	public inventoryId: number;

	constructor(props) {
		super(props);
	}
}

export default Inventory;
