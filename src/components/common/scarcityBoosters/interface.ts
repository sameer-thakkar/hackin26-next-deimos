export type BoosterType =
	| { boosterType: 'likelyToSellOut'; ticketCount: undefined }
	| { boosterType: 'xTicketsLeft'; ticketCount: number };
