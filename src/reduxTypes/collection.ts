export type Video = {
	url: string;
	type: 'VIDEO';
	metadata: {
		altText: string | null;
		height: number | null;
		width: number | null;
		videoDuration: number | null;
		uploadDate: string | null;
	};
	info: {
		sourceType: string;
		sourceUrl: string;
		credit: string;
		filename: string;
		fileSize: number;
	};
};

export type Videos = Array<Video>;
