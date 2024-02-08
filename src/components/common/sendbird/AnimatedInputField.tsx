import React, { useEffect, useRef, useState } from 'react';

import PlatformUtils from 'Utils/platformUtils';

import Conditional from '../conditional';

import { ArrowButton } from './ArrowButton';
import { ProgressCircle } from './ProgressCircle';
import { SBAnimatedInputContainer } from './styles';

interface IAnimatedInputField {
	onSubmit?: (data: string) => void;
	loading?: boolean;
	limit?: number;
	enableExitAnimation: boolean;
}

const isDesktop = PlatformUtils.isDesktop();
export const AnimatedInputField: React.FC<IAnimatedInputField> = props => {
	const {
		onSubmit,
		loading,
		limit = 15,
		enableExitAnimation = false,
	} = props;
	const [text, setText] = useState<string>('');
	const [open, setOpen] = useState<boolean>(false);
	const textAreaRef = useRef<HTMLTextAreaElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const characterCount = text.length;
	const isLimitReached = characterCount >= limit;

	const onInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		const value = e?.target?.value;
		setText(value);
	};

	const animateInputHeight = () => {
		textAreaRef?.current?.classList?.add('animate-height');
		setOpen(true);
	};

	const onArrowButtonClick = () => {
		if (onSubmit) {
			onSubmit(text);
		}
	};

	useEffect(() => {
		if (enableExitAnimation) {
			const containerElementClasslist = containerRef?.current?.classList;
			if (
				containerElementClasslist &&
				!containerElementClasslist?.contains('animate-out')
			) {
				containerElementClasslist?.add('animate-out');
			}
		}
	}, [enableExitAnimation]);

	return (
		<SBAnimatedInputContainer
			$open={open}
			$isDesktop={isDesktop}
			ref={containerRef}
		>
			<Conditional if={!enableExitAnimation}>
				<textarea
					placeholder='Write your feedback (optional)'
					className='text-input-area'
					onFocus={animateInputHeight}
					onChange={onInputChange}
					ref={textAreaRef}
				/>
			</Conditional>
			<Conditional if={open && !enableExitAnimation}>
				<div className='bottom-container'>
					<div className='limit-container'>
						<p className='min-chars'>* min {limit} characters</p>
						<div
							className={`separator ${
								isLimitReached
									? 'count-success-for-separator'
									: ''
							}`}
						/>
						<div className='progress-bar'>
							<ProgressCircle
								characterCount={characterCount}
								limit={limit}
							/>
						</div>
					</div>
					<div className='arrow-container'>
						<ArrowButton
							disabled={!isLimitReached}
							loading={loading}
							onClick={onArrowButtonClick}
						/>
					</div>
				</div>
			</Conditional>
		</SBAnimatedInputContainer>
	);
};
