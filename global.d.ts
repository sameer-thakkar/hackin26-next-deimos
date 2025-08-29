declare global {
	interface Window {
		newrelic: {
			noticeError(error: Error): void;
		};
	}
}

export {};
