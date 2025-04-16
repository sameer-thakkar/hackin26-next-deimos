import React from 'react';
import { useSelector } from 'react-redux';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { getPricing, getSeatSvg } from 'Utils/stateUtils';

const seatingStyles = css({
	width: '80%',
	height: '30rem',
	backgroundColor: '#f8f8f8',
	borderRadius: '8px',
	'& svg': {
		height: '100% !important',
		width: '100%',
	},
});

export const OldSvg = ({ id }: { id: string }) => {
	const { seatSVG, pricing } = useSelector(state => ({
		pricing: getPricing(state, id),
		seatSVG: getSeatSvg(state, id),
	}));

	return (
		<Conditional if={pricing?.seatingChartUpload && seatSVG}>
			<div
				className={seatingStyles}
				dangerouslySetInnerHTML={{
					__html: seatSVG,
				}}
				data-qa-marker='broadway-svg'
			/>
		</Conditional>
	);
};
