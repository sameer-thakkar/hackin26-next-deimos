import { List, Map, Record } from 'immutable';
import Currency from './currency';
import Inventory from './inventory';
import PriceProfile from './priceProfile';
import Tour from './tour';
import Variant from 'Models/variant';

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
	inventoryMapByTourDate: null,
	inventoryStructure: null,
	priceProfileMap: null,
	seatingChartUpload: null,
	seatmapEmbeddedUrl: null,
	sortedInventoryDates: null,
	sortedInventoryDatesByTour: null,
	toDate: null,
	tourIds: null,
	tourMap: null,
	variants: null,
	variantIds: null,
	vendorCode: null,
}) {
	public currency: Currency;
	public fromDate: string;
	public inventoryList: List<Inventory>;
	public priceProfileMap: Map<string, PriceProfile>;
	public inventoryMap: Map<string, Map<string, List<Inventory>>>;
	public inventoryMapByDateTime: Map<string, Map<string, List<Inventory>>>;
	public inventoryMapByTourDate: Map<string, Map<string, List<Inventory>>>;
	public inventoryStructure: string;
	public seatingChartUpload?: SeatingChartUpload;
	public seatmapEmbeddedUrl?: string;
	public sortedInventoryDates: List<string>;
	public sortedInventoryDatesByTour: Map<number, List<string>>;
	public toDate: string;
	public tourIds: List<number>;
	public tourMap: Map<string, List<Tour>>;
	public variants: List<Variant>;
	public variantIds: List<number>;
	public vendorCode: string;

	constructor(props) {
		super(props);
	}
}

export default Pricing;
