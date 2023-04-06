import React from 'react';

const SafetyMeasureTag = ({
    text
}: any) => {
	let color = '#FFFFFF';
	if (text.includes('Mandatory Masks')) color = '#CFDFFF';
	else if (text.includes('Social Distancing')) color = '#D0F8C3';
	else if (text.includes('Frequent Cleaning')) color = '#EDE2FE';
	else if (text.includes('Reduced Capacity')) color = '#D0EFFC';
	else if (text.includes('Hand Sanitisation Station')) color = '#C1F5E8';
	else if (text.includes('Timed Entry')) color = '#FFEAB6';
	else if (text.includes('Unidirectional Flow')) color = '#FDE2D5';
	else if (text.includes('Temperature Check')) color = '#FEDBE5';
	else if (text.includes('Only Handbags Allowed')) color = '#FFDAF5';
	else if (text.includes('No Audio Guides')) color = '#FFFFFF';
	else if (text.includes('Only Card Accepted')) color = '#9CC7FF';

	return (
		<span
			css={`
				background: ${color};
				border-radius: 20px;
				padding: 0 10px;
				width: max-content;
			`}
		>
			{text}
		</span>
	);
};

export default SafetyMeasureTag;
