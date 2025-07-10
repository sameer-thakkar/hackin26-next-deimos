import { Icon } from '@headout/eevee';
import SvgInfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';
import type { SystemStyleObject } from '@headout/pixie/types';

interface ICurrencyChangeInfoIcon {
	width?: number;
	height?: number;
	className?: SystemStyleObject;
}

export const CurrencyChangeInfoIcon = ({
	width,
	height,
	className,
}: ICurrencyChangeInfoIcon) => {
	return (
		<Icon
			svg={SvgInfoCircle}
			className={css(
				css.raw({
					height: '0.875rem',
					width: '0.875rem',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					marginTop: 'space.2',
				}),
				className,
			)}
			width={width}
			height={height}
		/>
	);
};
