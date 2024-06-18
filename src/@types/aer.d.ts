declare module '@headout/aer/src/atoms/TextBlock' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/OldButton' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/Link' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/Image' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/Input' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/Icon' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/PhoneInput' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/Dropdown' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/DropdownList' {
	export default React.Component;
}

declare module '@headout/aer/src/atoms/Button' {
	type ButtonPropsType = import('./declarationTypes').ButtonPropsType;
	export default React.Component<ButtonPropsType>;
}

declare module '@headout/aer/src/layout/Container' {
	export default React.Component;
}

declare module '@headout/aer/src/layout/ContainerItem' {
	export default React.Component;
}

declare module '@headout/aer/src/molecules/FormElement' {
	export default React.Component;
}

declare module '@headout/aer/src/molecules/DateListItem' {
	export default React.Component;
}

declare module '@headout/aer/src/molecules/RouteTimeline' {
	export default React.Component;
}

declare module '@headout/aer/src/tokens/typography' {
	export default function getFontDetailsByLabel(label: string): string;
}

declare module '@headout/aer/src/tokens/index' {
	const tokens = {
		colors: Record<string, any>,
		gradients: Record<string, any>,
		typography: Record<string, any>,
	};
	export default tokens;
}
