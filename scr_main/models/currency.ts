import { Record } from 'immutable';

class Currency extends Record({
	code: '',
	currencyName: '',
	localSymbol: '',
	precision: 2,
	symbol: '',
}) {
	public code: string;
	public currencyName: string;
	public symbol: string;
	public localSymbol: string;
	public precision: number;
}

export default Currency;
