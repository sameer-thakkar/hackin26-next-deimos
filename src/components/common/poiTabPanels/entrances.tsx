import React from 'react';

import Conditional from '../conditional';
import Image from '../image';

import {
	StyledDescription,
	StyledEntranceCardContainer,
	StyledEntrancesPanelContainer,
	StyledTitle,
} from './styles';
import type { TEntrances } from './types';

const EntrancesPanel = ({ data }: { data: TEntrances[] }) => {
	const hasImageUrls = data.every(item => item.imageUrl);

	return (
		<StyledEntrancesPanelContainer>
			{data.map(item => (
				<StyledEntranceCardContainer
					showBorder={!hasImageUrls}
					key={item.name}
				>
					<Conditional if={hasImageUrls && item.imageUrl}>
						{item.imageUrl && (
							<Image
								width={282}
								height={176}
								src={item.imageUrl}
								alt={item.name}
							/>
						)}
					</Conditional>
					<StyledTitle>{item.name}</StyledTitle>
					<StyledDescription
						dangerouslySetInnerHTML={{ __html: item.description }}
					/>
				</StyledEntranceCardContainer>
			))}
		</StyledEntrancesPanelContainer>
	);
};

export default EntrancesPanel;
