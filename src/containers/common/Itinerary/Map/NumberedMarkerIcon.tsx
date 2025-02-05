import { COLORS } from '@headout/fresh-aer';

import EmptyMarker from 'Assets/svg/emptyMarkerIcon';

import type { TNumberedMarkerIcon } from './interface';
import { IconWrapper, MarkerText } from './styles';

const NumberedMarkerIcon = ({
	title,
	stopNumber,
	color = COLORS.BRAND_COLORS.PURPS,
}: TNumberedMarkerIcon) => {
	return (
		<IconWrapper>
			<EmptyMarker color={color} fill={color} aria-placeholder={title} />
			<MarkerText>{stopNumber}</MarkerText>
		</IconWrapper>
	);
};

export default NumberedMarkerIcon;
