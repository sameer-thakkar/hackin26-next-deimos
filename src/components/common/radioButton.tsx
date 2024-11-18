import {
	RadioButtonDisabled,
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

export const RadioButton = ({
	paymentMethod,
	isSelected,
	disabled,
}: {
	paymentMethod: any;
	isSelected?: boolean;
	disabled?: boolean;
}) => {
	if (disabled) {
		return (
			<RadioButtonDisabled aria-label={`disabled - ${paymentMethod}`} />
		);
	}
	if (isSelected) {
		return (
			<RadioButtonSelected aria-label={`selected - ${paymentMethod}`} />
		);
	} else {
		return (
			<RadioButtonUnselected
				aria-label={`unselected - ${paymentMethod}`}
			/>
		);
	}
};
