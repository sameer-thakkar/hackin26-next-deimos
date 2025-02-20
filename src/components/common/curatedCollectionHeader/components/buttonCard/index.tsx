import { useState } from 'react';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components';

import { ChevronRightSvg } from 'Assets/svg/collections';

import { buttonCardRecipe } from './styles';
import type { TButtonCardProps } from './types';

const ButtonCard = ({
	children,
	label,
	subtext,
	dataQAMarker,
	showDivider = false,
	onClick,
}: TButtonCardProps) => {
	const [isPressed, setIsPressed] = useState(false);
	const isClickable = !!onClick;
	const styles = buttonCardRecipe({
		showDivider,
		isClickable,
		isPressed,
	});

	return (
		<div
			tabIndex={isClickable ? 0 : -1}
			role={'button'}
			onClick={onClick}
			className={styles.root}
			onMouseDown={() => isClickable && setIsPressed(true)}
			onMouseUp={() => isClickable && setIsPressed(false)}
			aria-label={label}
			aria-disabled={!isClickable}
			data-qa-marker={dataQAMarker}
		>
			{children}
			<div className={styles.content}>
				<Text className={styles.label}>{label}</Text>
				<Text className={styles.subtext}>
					{subtext}

					<Conditional if={!!onClick}>
						<ChevronRightSvg height={10} width={10} />
					</Conditional>
				</Text>
			</div>
		</div>
	);
};

export default ButtonCard;
