import { RadioButton, TitleSection } from '../../styles';

import { TitleProps } from './types';

export const Title = ({ isSelected, children, isUnavailable }: TitleProps) => (
	<TitleSection $isUnavailable={Boolean(isUnavailable)}>
		<div className='title'>{children}</div>
		<RadioButton
			$isUnavailable={isUnavailable}
			className={isSelected ? 'selected' : ''}
		>
			<div />
		</RadioButton>
	</TitleSection>
);
