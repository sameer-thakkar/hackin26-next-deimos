import { Record } from 'immutable';

class CashbackConfig extends Record(
	{
		showInfo: true,
	},
	'Cashback',
) {
	public showInfo: boolean;
}

export default CashbackConfig;
