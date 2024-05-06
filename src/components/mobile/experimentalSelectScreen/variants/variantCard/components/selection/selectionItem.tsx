import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import { Chevron } from 'Assets/commonSvgs';

import colors from 'Static/typography/colors';

import { Arrow, ChevronWrapper, Selection } from '../../styles';

import { SelectionItemProps } from './types';

export const SelectionItem: React.FC<SelectionItemProps> = ({
	icon: Icon,
	text,
	disabled,
	onClick,
	subtext,
	isNextTab,
}) => (
	<Selection
		onClick={!disabled ? onClick : undefined}
		$disabled={disabled}
		$isNextTab={isNextTab}
	>
		<div>
			<div className='title'>
				<Icon
					color={disabled ? colors.GREY_DS.G4a : colors.GREY_DS.G2}
				/>
				<span>{text}</span>
			</div>
			<Conditional if={subtext}>
				<p className='subtext'>{subtext}</p>
			</Conditional>
		</div>

		<Conditional if={!disabled && !subtext}>
			<RenderOneOf positionalConditions={[isNextTab, !isNextTab]}>
				<AnimatedChevron />
				<Chevron orientation='right' />
			</RenderOneOf>
		</Conditional>
	</Selection>
);

const AnimatedChevron = () => {
	return (
		<ChevronWrapper>
			<Arrow>
				<Chevron orientation='right' />
			</Arrow>
		</ChevronWrapper>
	);
};
