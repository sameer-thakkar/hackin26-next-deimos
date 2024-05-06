import { RadioButton, TitleSection } from '../../styles';

import { TitleProps } from './types';

export const Title = ({ isSelected, children, isUnavailable }: TitleProps) => (
	<TitleSection $isUnavailable={isUnavailable}>
		<h4>{children}</h4>
		<RadioButton
			$isUnavailable={isUnavailable}
			className={isSelected ? 'selected' : ''}
		>
			<div />
		</RadioButton>
	</TitleSection>
);
