import type { CSSProperties } from 'react';

import { gradientBackgroundBoxStyles } from './styles';
import type { TProps } from './types';

const GradientBackgroundLayer = (props: TProps) => {
	const { solidColor, gradientColor, positions, dimensions, blurLevel } =
		props;
	const classes = gradientBackgroundBoxStyles();

	const position1 = positions[0] as CSSProperties;
	const position2 = positions[1] as CSSProperties;

	return (
		<div className={classes.container} style={{ background: solidColor }}>
			<div
				style={{
					width: dimensions[0].width,
					height: dimensions[0].height,
					top: position1.top,
					left: position1.left,
					background: props.gradientColor,
					filter: `blur(${blurLevel}px)`,
				}}
				className={classes.circle}
			/>
			<div
				style={{
					width: dimensions[1].width,
					height: dimensions[1].height,
					top: position2.top,
					left: position2.left,
					background: gradientColor,
					filter: `blur(${blurLevel}px)`,
				}}
				className={classes.circle}
			/>
		</div>
	);
};

export default GradientBackgroundLayer;
