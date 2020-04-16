import { List, Map, Record } from 'immutable';
import Currency from './currency';
import Inventory from './inventory';
import PriceProfile from './priceProfile';
import Tour from './tour';

class SeatingChartUpload extends Record({
	id: null,
	tourGroupId: null,
	type: null,
	url: null,
}) {
	public id: number;
	public tourGroupId: number;
	public type: string;
	public url: string;

	constructor(props) {
		super(props);
	}
}

class Pricing extends Record({
	currency: null,
	fromDate: null,
	inventoryList: null,
	inventoryMap: null,
	inventoryMapByDateTime: null,
	inventoryStructure: null,
	priceProfileMap: null,
	seatingChartUpload: null,
	seatmapEmbeddedUrl: null,
	sortedInventoryDates: null,
	toDate: null,
	tourMap: null,
	tours: null,
	vendorCode: null,
}) {
	public tours: List<Tour>;
	public inventoryList: List<Inventory>;
	public priceProfileMap: Map<string, PriceProfile>;
	public inventoryMap: Map<string, Map<string, List<Inventory>>>;
	public inventoryMapByDateTime: Map<string, Map<string, List<Inventory>>>;
	public sortedInventoryDates: List<string>;
	public tourMap: Map<string, List<Tour>>;
	public currency: Currency;
	public inventoryStructure: string;
	public seatingChartUpload?: SeatingChartUpload;
	public seatmapEmbeddedUrl?: string;
	public vendorCode: string;
	public fromDate: string;
	public toDate: string;

	constructor(props) {
		super(props);
	}
}

export default Pricing;
