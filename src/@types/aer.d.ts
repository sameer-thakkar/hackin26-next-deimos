declare module '@headout/aer' {
	type ButtonPropsType = import('./declarationTypes').ButtonPropsType;
	type FormElementPropsType =
		import('./declarationTypes').FormElementPropsType;
	function getFontDetailsByLabel(label: string): string;
	const tokens = {
		colors: Record<string, any>,
		gradients: Record<string, any>,
		typography: Record<string, any>,
	};
	const PhoneInput = React.Component;
	const Icon = React.Component;
	const TextBlock = React.Component;
	const Input = React.Component;
	const Image = React.Component;
	const Link = React.Component;
	const OldButton = React.Component;
	const Dropdown = React.Component;
	const Container = React.Component;
	const ContainerItem = React.Component;
	const FormElement = React.Component<FormElementPropsType>;
	const DateListItem = React.Component;
	const TabularDropdown = React.Component;
	const Button = React.Component<ButtonType>;
}
