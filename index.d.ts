declare module '*.svg' {
	const content: string;
	export default content;
}

declare namespace JSX {}

declare module '@headout/aer/src/atoms/RouteDetails';
declare namespace paypal {
	type ButtonsOptions = {
		createOrder?: (data: any, actions: any) => Promise<string>;
		onApprove?: (data: any, actions: any) => Promise<void>;
		onError?: (err: any) => void;
		onCancel?: (err: any) => void;
		onClick: (data: any, actions: any) => void;
		style?: Record<string, number | string | boolean>;
		fundingSource: FUNDING;
	};

	function Buttons(options: ButtonsOptions): {
		render: (selector: string) => void;
		isEligible: () => boolean;
	};

	type MessagesOptions = {
		onRender: () => void;
		onClick: (data: any, actions: any) => void;
	};

	function Messages(options: MessagesOptions): {
		render: (selector: string) => void;
	};

	enum FUNDING {
		PAYLATER = 'paylater',
		PAYPAL = 'paypal',
	}
}

declare module 'react-lottie' {
	export default React.Component;
}
