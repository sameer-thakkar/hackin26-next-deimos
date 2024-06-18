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
		onError?: (err: any) => Promise<void>;
		onCancel?: (err: any) => Promise<void>;
		onClick: (data: any, actions: any) => void;
		style?: Record<string, number | string | boolean>;
	};

	type Buttons = {
		render: (selector: string) => void;
	};

	function Buttons(options: ButtonsOptions): Buttons;
}

declare module 'react-lottie' {
	export default React.Component;
}
