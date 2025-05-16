export type TMoneyAmount = {
	currency: string;
	value: number;
};

export type TInsuranceConfig = {
	id: number;
	vendorId: number;
	tourId: number;
	premiumPercentage: number;
	coveragePercentage: number;
	maxInsurableThresholdAmount: TMoneyAmount | null;
	maxRefundAmount: number | null;
	releasePeriod: number | null;
	isActive: boolean;
	cancellationDeadlineMinutes: number;
	productType: string;
};
