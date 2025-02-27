import { useEffect, useRef, useState } from 'react';

import { Button, Checkbox } from '@headout/eevee';

import GenericDrawer from 'Containers/mobile/genericDrawer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import {
	Container as StyledButton,
	Icon,
} from 'Components/common/pillSingleSelector/styles';
import RenderOneOf from 'Components/common/renderOneOf';

import { ChevronDownSvg } from 'Assets/svg/desktop/chevronDown';
import { CrossIconSvg } from 'Assets/svg/shareItems';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import { strings } from 'Constants/strings';

import {
	BottomSheetHeader,
	BottomSheetHeaderText,
	BottomSheetInnerContainer,
	ButtonsContainer,
	Container,
	CountContainer,
	Dropdown,
	DropdownItem,
	DropdownItemInfoContainer,
} from './styles';
import type { TProps } from './types';

const MultiSelectionDropDown = ({
	options,
	onSelect,
	optionsStates,
	className,
	isDesktop,
	onReset,
	onApply,
	drawerAsPortal = false,
	onDropdownClick,
}: TProps) => {
	const [isVisible, setIsVisible] = useState(false);
	const [showPrevShadow, setShowPrevShadow] = useState(false);
	const [showNextShadow, setShowNextShadow] = useState(false);

	const containerRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLDivElement>(null);

	useCaptureClickOutside(containerRef, () => setIsVisible(false), [
		buttonRef,
	]);
	const handleApply = () => {
		onApply?.();
		setIsVisible(false);
	};

	useEffect(() => {
		if (options.length === 0) return;

		const prevObserver = new IntersectionObserver(
			([entry]) => setShowPrevShadow(!entry.isIntersecting),
			{ threshold: 0.5 },
		);
		const firstItem = document.querySelector(
			`[data-dropdown-id="dd-${options[0].identifier}"]`,
		);
		if (firstItem) prevObserver.observe(firstItem);

		const nextObserver = new IntersectionObserver(
			([entry]) => setShowNextShadow(!entry.isIntersecting),
			{ threshold: 0.5 },
		);
		const lastItem = document.querySelector(
			`[data-dropdown-id="dd-${options[options.length - 1].identifier}"]`,
		);
		if (lastItem) nextObserver.observe(lastItem);

		return () => {
			prevObserver.disconnect();
			nextObserver.disconnect();
		};
	}, [options]);

	if (!options.length) return null;

	const optionComponents = options.map(
		({ identifier, title, iconUrl }, index) => {
			const isSelected = optionsStates[index];
			return (
				<DropdownItem
					$isSelected={isSelected}
					data-dropdown-id={`dd-${identifier}`}
					key={identifier}
				>
					<DropdownItemInfoContainer>
						<Conditional if={iconUrl}>
							<Icon $svgUrl={iconUrl!} $isActive={isSelected} />
						</Conditional>
						<LSpan className='dropdown-content-title'>
							{title}
						</LSpan>
					</DropdownItemInfoContainer>

					<Checkbox
						onCheckedChange={() => {
							onSelect(index, !isSelected, identifier);
						}}
						id={identifier.toString()}
						size='small'
						variant='unstyled'
						css={{
							'#checkbox-box': {
								height: '1.125rem',
								width: '1.125rem',
							},
						}}
						hasCheckAnimation={false}
						defaultChecked={isSelected ? 'yes' : 'no'}
					/>
				</DropdownItem>
			);
		},
	);

	const numberOfSelectedItems = optionsStates.filter(
		isSelected => isSelected,
	).length;

	return (
		<Container
			$showNextShadow={showNextShadow}
			$showPrevShadow={showPrevShadow}
			$isVisible={isVisible}
			className={className}
			$isSelected={numberOfSelectedItems > 0}
		>
			<StyledButton
				onClick={() => {
					setIsVisible(!isVisible);
					onDropdownClick?.();
				}}
				ref={buttonRef}
			>
				<CountContainer $isVisible={numberOfSelectedItems > 0}>
					<LSpan className='counter-text'>
						{numberOfSelectedItems}
					</LSpan>
				</CountContainer>
				<LSpan className='pill-selector-text'>
					{strings.CATEGORIES}
				</LSpan>
				<ChevronDownSvg />
			</StyledButton>
			<RenderOneOf
				positionalConditions={[Boolean(isDesktop), !isDesktop]}
			>
				<Dropdown $isVisible={isVisible} ref={containerRef}>
					{optionComponents}
				</Dropdown>
				<GenericDrawer
					isVisible={isVisible}
					setIsVisible={setIsVisible}
					cta={
						<ButtonsContainer>
							<Button
								as='button'
								size='medium'
								variant='tertiary'
								btnType='black'
								primaryText={strings.RESET}
								onClick={onReset}
								data-qa-marker={'reset-button'}
								data-qa-id={'reset-button'}
							/>
							<Button
								as='button'
								size='medium'
								variant='primary'
								primaryText={strings.APPLY}
								onClick={handleApply}
								data-qa-marker={'apply-button'}
								data-qa-id={'apply-button'}
							/>
						</ButtonsContainer>
					}
					asPortal={drawerAsPortal}
					isOverHeader
				>
					<BottomSheetHeader>
						<BottomSheetHeaderText>
							{strings.CATEGORIES}
						</BottomSheetHeaderText>
						<CrossIconSvg onClick={() => setIsVisible(false)} />
					</BottomSheetHeader>
					<BottomSheetInnerContainer>
						{optionComponents}
					</BottomSheetInnerContainer>
				</GenericDrawer>
			</RenderOneOf>
		</Container>
	);
};

export default MultiSelectionDropDown;
