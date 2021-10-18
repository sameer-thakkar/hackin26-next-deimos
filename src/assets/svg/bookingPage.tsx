import * as React from 'react';

export const PencilEditSvg = props => {
	return (
		<svg viewBox='0 0 12 12' {...props}>
			<path
				d='M11.808 2.688l-1.216 1.216-2.496-2.496L9.312.192A.642.642 0 0 1 9.784 0c.187 0 .344.064.472.192l1.552 1.552a.642.642 0 0 1 .192.472.642.642 0 0 1-.192.472zM0 9.504l7.376-7.376 2.496 2.496L2.496 12H0V9.504z'
				fill='#FFF'
				fillRule='evenodd'
			/>
		</svg>
	);
};

export const CrossSvg = props => {
	return (
		<svg viewBox='0 0 13 13' version={1.1} {...props}>
			<path
				fill='#FFFFFF'
				stroke='#FFFFFF'
				strokeWidth={0.3}
				d='M1.82137108,0.35870594 C1.61003148,0.35870594 1.39839496,0.438024617 1.23713473,0.59927385 C0.914655504,0.921744824 0.914628011,1.4452206 1.23713473,1.76773556 L5.3267892,5.85738728 L1.23713473,9.94706925 C0.914628011,10.2695677 0.914655504,10.793071 1.23713473,11.115542 C1.55965519,11.4380679 2.08312546,11.4380404 2.40560743,11.115542 L6.49526191,7.02585999 L10.5849164,11.115542 C10.9074039,11.4380404 11.4308824,11.4380404 11.7533891,11.115542 C12.0758876,10.7930435 12.0758931,10.2695952 11.7533891,9.94706925 L7.66373461,5.85738728 L11.7533891,1.76773556 C12.0758931,1.4451931 12.0758876,0.921772317 11.7533891,0.59927385 C11.4308824,0.276775383 10.9074039,0.276775383 10.5849164,0.59927385 L6.49526191,4.68891733 L2.40560743,0.59927385 C2.24436645,0.438024617 2.03271343,0.358733434 1.82137108,0.35870594 Z'
				transform='translate(0 .638)'
			/>
		</svg>
	);
};

export const LongRightArrowSvg = props => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 31.5 31.5'
			{...props}
		>
			<path d='M21.2 5c-0.4-0.4-1.1-0.4-1.6 0 -0.4 0.4-0.4 1.1 0 1.6l8 8H1.1C0.5 14.6 0 15.1 0 15.7c0 0.6 0.5 1.1 1.1 1.1h26.6l-8 8c-0.4 0.4-0.4 1.2 0 1.6 0.4 0.4 1.2 0.4 1.6 0l10-10c0.4-0.4 0.4-1.1 0-1.6L21.2 5z' />
		</svg>
	);
};

export const RadioButtonSelected = props => (
	<svg viewBox='0 0 24 24' fill='none' {...props}>
		<circle cx='12' cy='12' r='12' fill='#8000FF' />
		<circle cx='12.0002' cy='12.0002' r='4.8' fill='white' />
	</svg>
);

export const RadioButtonUnselected = props => (
	<svg viewBox='0 0 24 24' fill='none' {...props}>
		<circle cx='12' cy='12' r='11.5' fill='white' stroke='#C4C4C4' />
	</svg>
);

export const VerticalLineSvg = props => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='1'
		height='20'
		fill='none'
		viewBox='0 0 1 20'
		{...props}
	>
		<path stroke='#fff' d='M0.5 20L0.5 0'></path>
	</svg>
);
