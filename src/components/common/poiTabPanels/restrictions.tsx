import React from 'react';

import { CrossIcon } from 'Assets/svg/descriptors/quickInfo';

import Conditional from '../conditional';

import {
	StyledGridContainer,
	StyledRestrictionItem,
	StyledRestrictionPanelContainer,
} from './styles';
import type { TRestrictionsPanelProps } from './types';

const RestrictionsPanel = ({ data, heading }: TRestrictionsPanelProps) => {
	const slicedData = data.slice(0, 10);
	return (
		<StyledRestrictionPanelContainer>
			<Conditional if={heading}>
				<div className='panel-heading'>{heading}</div>
			</Conditional>
			<StyledGridContainer>
				<div className='col-container'>
					{slicedData
						.slice(0, Math.ceil(slicedData.length / 2))
						.map((item: any) => (
							<StyledRestrictionItem key={item.label}>
								<div className='icon'>
									<CrossIcon />
								</div>
								<div className='text-container'>
									<div className='heading'>{item.label}</div>
									<div className='description'>
										{item.customDescription}
									</div>
								</div>
							</StyledRestrictionItem>
						))}
				</div>
				<div className='col-container'>
					{slicedData
						.slice(
							Math.ceil(slicedData.length / 2),
							slicedData.length,
						)
						.map((item: any) => (
							<StyledRestrictionItem>
								<div className='icon'>
									<CrossIcon />
								</div>
								<div className='text-container'>
									<div className='heading'>{item.label}</div>
									<div className='description'>
										{item.customDescription}
									</div>
								</div>
							</StyledRestrictionItem>
						))}
				</div>
			</StyledGridContainer>
		</StyledRestrictionPanelContainer>
	);
};

export default RestrictionsPanel;
