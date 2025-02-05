import type { ReactNode } from 'react';

import Conditional from 'Components/common/conditional';

import { FieldContainer, Placeholder, Title, Value } from './style';

export const Field = ({
	icon,
	title,
	placeholderTitle,
	onClick,
	value,
	isFocused,
	qaMarker,
}: {
	icon: ReactNode;
	title: string;
	placeholderTitle: string;
	value?: string;
	onClick?: () => void;
	isFocused?: boolean;
	qaMarker?: string;
}) => (
	<FieldContainer
		onClick={onClick}
		className='field'
		data-qa-marker={qaMarker ? qaMarker : title + '-field'}
		date-qa-marker-value={value}
		$isFocused={isFocused}
	>
		{icon}
		<Title $shouldDim={!!value}>{title}</Title>

		<Conditional if={!value}>
			<Placeholder>{placeholderTitle}</Placeholder>
		</Conditional>

		<Conditional if={value}>
			<Value> {value}</Value>
		</Conditional>
	</FieldContainer>
);
