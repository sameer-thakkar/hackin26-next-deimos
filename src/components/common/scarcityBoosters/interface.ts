// TODO: use an Enum for boosterType
export type BoosterType =
	| { boosterType: 'likelyToSellOut'; ticketCount: undefined }
	| { boosterType: 'xTicketsLeft'; ticketCount: number }
	| { boosterType: 'HOExclusive'; ticketCount?: undefined };
