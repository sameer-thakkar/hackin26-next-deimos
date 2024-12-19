export type TInsuranceConfig = {
	id: number;
	vendorId: number;
	tourId: number;
	premiumPercentage: number;
	coveragePercentage: number;
	maxInsurableThresholdAmount: number | null;
	maxRefundAmount: number | null;
	isActive: boolean;
	cancellationDeadlineMinutes: number;
	productType: string;
};
