import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { CrossSvg } from 'Assets/svg/crossIcon';

import { Container, Icon } from './styles';
import type { TProps } from './types';

const PillSingleSelector = ({
	text,
	icon,
	isSelected = false,
	onSelect,
	onDeselect,
	className,
	dataSelector,
}: TProps) => {
	return (
		<Container
			$isSelected={isSelected}
			onClick={isSelected ? onDeselect : onSelect}
			className={className}
			data-selector={dataSelector}
			key={dataSelector}
		>
			<Conditional if={icon?.url}>
				<Icon $svgUrl={icon!.url} $isActive={isSelected} />
			</Conditional>
			<LSpan className='pill-selector-text'>{text}</LSpan>
			<CrossSvg className='pill-selector-unselect-icon' />
		</Container>
	);
};

export default PillSingleSelector;
