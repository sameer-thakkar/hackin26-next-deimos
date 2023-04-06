import dayjs from 'Utils/dayjsUtil';

const WILDCARDS = {
	DAILY: 'DAILY',
	WEEKLY: 'WEEKLY',
	FORTNIGHTLY: 'FORTNIGHTLY',
	MONTHLY: 'MONTHLY',
};

export const computeTimestampFromWildcard = (wildCard: any) => {
	switch (wildCard) {
		case WILDCARDS.DAILY: // Ends today mightnight
			return dayjs().utc().endOf('day').unix() * 1000;
		case WILDCARDS.WEEKLY:
			return dayjs().utc().endOf('week').unix() * 1000;
		case WILDCARDS.MONTHLY:
			return dayjs().utc().endOf('month').unix() * 1000;
		default:
			return null;
	}
};
